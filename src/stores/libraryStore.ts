import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { generateUUID } from '../utils/uuid';
import { Book, ReadingProgress } from '../types';

interface LibraryState {
  books: Book[];
  progress: Record<string, ReadingProgress>; // bookId -> progress
  sortBy: 'recent' | 'title' | 'progress';

  // Actions
  addBook: (book: Omit<Book, 'id' | 'addedAt' | 'lastReadAt'>) => string;
  removeBook: (bookId: string) => void;
  updateBook: (bookId: string, updates: Partial<Book>) => void;
  getBook: (bookId: string) => Book | undefined;
  updateLastRead: (bookId: string) => void;
  saveProgress: (bookId: string, wordIndex: number, totalWords: number, position?: string) => void;
  getProgress: (bookId: string) => ReadingProgress | undefined;
  setSortBy: (sort: 'recent' | 'title' | 'progress') => void;
  getSortedBooks: () => Book[];
}

export const useLibraryStore = create<LibraryState>()(
  persist(
    (set, get) => ({
      books: [],
      progress: {},
      sortBy: 'recent',

      addBook: (bookData) => {
        const id = generateUUID();
        const newBook: Book = {
          ...bookData,
          id,
          addedAt: Date.now(),
          lastReadAt: null,
        };
        set((state) => ({
          books: [...state.books, newBook],
        }));
        return id;
      },

      removeBook: (bookId) =>
        set((state) => ({
          books: state.books.filter((book) => book.id !== bookId),
          progress: Object.fromEntries(
            Object.entries(state.progress).filter(([id]) => id !== bookId)
          ),
        })),

      updateBook: (bookId, updates) =>
        set((state) => ({
          books: state.books.map((book) =>
            book.id === bookId ? { ...book, ...updates } : book
          ),
        })),

      getBook: (bookId) => {
        return get().books.find((book) => book.id === bookId);
      },

      updateLastRead: (bookId) =>
        set((state) => ({
          books: state.books.map((book) =>
            book.id === bookId ? { ...book, lastReadAt: Date.now() } : book
          ),
        })),

      saveProgress: (bookId, wordIndex, totalWords, position) => {
        const percentage = totalWords > 0 ? (wordIndex / totalWords) * 100 : 0;
        const progressEntry: ReadingProgress = {
          id: generateUUID(),
          bookId,
          position: position || String(wordIndex),
          wordIndex,
          percentage,
          updatedAt: Date.now(),
        };
        set((state) => ({
          progress: {
            ...state.progress,
            [bookId]: progressEntry,
          },
        }));
      },

      getProgress: (bookId) => {
        return get().progress[bookId];
      },

      setSortBy: (sort) =>
        set({ sortBy: sort }),

      getSortedBooks: () => {
        const { books, progress, sortBy } = get();
        const sortedBooks = [...books];

        switch (sortBy) {
          case 'recent':
            return sortedBooks.sort((a, b) => {
              const aTime = a.lastReadAt || a.addedAt;
              const bTime = b.lastReadAt || b.addedAt;
              return bTime - aTime;
            });
          case 'title':
            return sortedBooks.sort((a, b) =>
              a.title.localeCompare(b.title)
            );
          case 'progress':
            return sortedBooks.sort((a, b) => {
              const aProgress = progress[a.id]?.percentage || 0;
              const bProgress = progress[b.id]?.percentage || 0;
              return bProgress - aProgress;
            });
          default:
            return sortedBooks;
        }
      },
    }),
    {
      name: 'speedreader-library',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
