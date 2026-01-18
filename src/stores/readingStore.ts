import { create } from 'zustand';
import { Book, ReadingState } from '../types';
import { tokenizeText } from '../services/textProcessor';

interface ReadingStoreState extends ReadingState {
  // Actions
  setCurrentBook: (book: Book | null) => void;
  loadText: (text: string) => void;
  setCurrentWordIndex: (index: number) => void;
  nextWord: () => void;
  previousWord: () => void;
  togglePlaying: () => void;
  setPlaying: (playing: boolean) => void;
  setWpm: (wpm: number) => void;
  startSession: () => void;
  endSession: () => void;
  incrementWordsRead: () => void;
  resetReading: () => void;
  jumpToPosition: (percentage: number) => void;
}

export const useReadingStore = create<ReadingStoreState>((set, get) => ({
  // Initial state
  currentBook: null,
  words: [],
  currentWordIndex: 0,
  isPlaying: false,
  wpm: 250,
  sessionStartTime: null,
  wordsReadInSession: 0,

  // Actions
  setCurrentBook: (book) =>
    set({ currentBook: book }),

  loadText: (text) => {
    const words = tokenizeText(text);
    set({
      words,
      currentWordIndex: 0,
      isPlaying: false,
      wordsReadInSession: 0,
    });
  },

  setCurrentWordIndex: (index) => {
    const { words } = get();
    set({
      currentWordIndex: Math.max(0, Math.min(index, words.length - 1)),
    });
  },

  nextWord: () => {
    const { currentWordIndex, words, isPlaying } = get();
    if (currentWordIndex < words.length - 1) {
      set({
        currentWordIndex: currentWordIndex + 1,
        wordsReadInSession: get().wordsReadInSession + 1,
      });
    } else if (isPlaying) {
      // End of text, stop playing
      set({ isPlaying: false });
    }
  },

  previousWord: () => {
    const { currentWordIndex } = get();
    if (currentWordIndex > 0) {
      set({ currentWordIndex: currentWordIndex - 1 });
    }
  },

  togglePlaying: () => {
    const { isPlaying, sessionStartTime } = get();
    if (!isPlaying && !sessionStartTime) {
      // Starting a new session
      set({
        isPlaying: true,
        sessionStartTime: Date.now(),
      });
    } else {
      set({ isPlaying: !isPlaying });
    }
  },

  setPlaying: (playing) =>
    set({ isPlaying: playing }),

  setWpm: (wpm) =>
    set({ wpm: Math.max(50, Math.min(800, wpm)) }),

  startSession: () =>
    set({
      sessionStartTime: Date.now(),
      wordsReadInSession: 0,
    }),

  endSession: () =>
    set({
      isPlaying: false,
      sessionStartTime: null,
    }),

  incrementWordsRead: () =>
    set((state) => ({
      wordsReadInSession: state.wordsReadInSession + 1,
    })),

  resetReading: () =>
    set({
      currentWordIndex: 0,
      isPlaying: false,
      sessionStartTime: null,
      wordsReadInSession: 0,
    }),

  jumpToPosition: (percentage) => {
    const { words } = get();
    const targetIndex = Math.floor((percentage / 100) * words.length);
    set({
      currentWordIndex: Math.max(0, Math.min(targetIndex, words.length - 1)),
    });
  },
}));
