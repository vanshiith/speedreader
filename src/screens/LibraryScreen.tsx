import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  SafeAreaView,
  Alert,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import { BookCard } from '../components/BookCard';
import { useLibraryStore } from '../stores/libraryStore';
import { useReadingStore } from '../stores/readingStore';
import { tokenizeText, countWords, SAMPLE_TEXT } from '../services/textProcessor';
import { RootTabParamList, Book } from '../types';

type LibraryScreenNavigationProp = BottomTabNavigationProp<RootTabParamList, 'Library'>;

type SortOption = 'recent' | 'title' | 'progress';

export const LibraryScreen: React.FC = () => {
  const navigation = useNavigation<LibraryScreenNavigationProp>();
  const [isLoading, setIsLoading] = useState(false);
  const [showSortModal, setShowSortModal] = useState(false);

  const {
    books,
    progress,
    sortBy,
    setSortBy,
    getSortedBooks,
    addBook,
    removeBook,
    getProgress,
  } = useLibraryStore();

  const { loadText, setCurrentBook, setCurrentWordIndex } = useReadingStore();

  const sortedBooks = getSortedBooks();

  const handleImportBook = useCallback(async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/epub+zip', 'application/pdf', 'text/plain'],
        copyToCacheDirectory: true,
      });

      if (result.canceled || !result.assets || result.assets.length === 0) {
        return;
      }

      setIsLoading(true);

      const file = result.assets[0];
      const fileExtension = file.name.split('.').pop()?.toLowerCase();

      let text = '';
      let fileType: 'epub' | 'pdf' = 'epub';

      if (fileExtension === 'txt') {
        // Read plain text file
        text = await FileSystem.readAsStringAsync(file.uri);
        fileType = 'pdf'; // Treat as PDF-like (simple text)
      } else if (fileExtension === 'epub') {
        // For now, show a message about EPUB support
        // Full EPUB parsing would require additional setup
        Alert.alert(
          'EPUB Support',
          'Full EPUB parsing requires additional setup. For now, try importing a .txt file or use the sample text.',
          [{ text: 'OK' }]
        );
        setIsLoading(false);
        return;
      } else if (fileExtension === 'pdf') {
        // PDF parsing requires native modules
        Alert.alert(
          'PDF Support',
          'PDF parsing requires additional setup. For now, try importing a .txt file or use the sample text.',
          [{ text: 'OK' }]
        );
        setIsLoading(false);
        return;
      }

      // Add book to library
      const bookId = addBook({
        title: file.name.replace(/\.[^/.]+$/, ''), // Remove extension
        author: null,
        filePath: file.uri,
        fileType,
        coverImage: null,
        totalWords: countWords(text),
      });

      // Store the text content (in a real app, this would be in SQLite)
      // For now, we'll load it directly when opening the book

      Alert.alert('Success', `"${file.name}" has been added to your library.`);
    } catch (error) {
      console.error('Error importing book:', error);
      Alert.alert('Error', 'Failed to import the file. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [addBook]);

  const handleAddSampleBook = useCallback(() => {
    const bookId = addBook({
      title: 'Sample: Speed Reading Guide',
      author: 'Speed Reader App',
      filePath: 'sample',
      fileType: 'pdf',
      coverImage: null,
      totalWords: countWords(SAMPLE_TEXT),
    });

    Alert.alert('Success', 'Sample book has been added to your library.');
  }, [addBook]);

  const handleBookPress = useCallback(
    (book: Book) => {
      // Load the book content
      if (book.filePath === 'sample') {
        loadText(SAMPLE_TEXT);
      } else {
        // In a real app, load from file system or database
        // For now, use sample text as placeholder
        loadText(SAMPLE_TEXT);
      }

      setCurrentBook(book);

      // Restore progress if available
      const bookProgress = getProgress(book.id);
      if (bookProgress) {
        setCurrentWordIndex(bookProgress.wordIndex);
      }

      navigation.navigate('Reader', { bookId: book.id });
    },
    [loadText, setCurrentBook, getProgress, setCurrentWordIndex, navigation]
  );

  const handleBookLongPress = useCallback(
    (book: Book) => {
      Alert.alert(
        book.title,
        'What would you like to do?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: () => {
              Alert.alert(
                'Delete Book',
                `Are you sure you want to delete "${book.title}"?`,
                [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => removeBook(book.id),
                  },
                ]
              );
            },
          },
        ]
      );
    },
    [removeBook]
  );

  const handleSortChange = useCallback(
    (sort: SortOption) => {
      setSortBy(sort);
      setShowSortModal(false);
    },
    [setSortBy]
  );

  const renderEmptyList = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="library-outline" size={64} color="#333333" />
      <Text style={styles.emptyTitle}>Your library is empty</Text>
      <Text style={styles.emptySubtitle}>
        Import books or start with a sample text
      </Text>
      <View style={styles.emptyActions}>
        <Pressable
          style={[styles.emptyButton, styles.primaryButton]}
          onPress={handleImportBook}
        >
          <Ionicons name="add" size={20} color="#FFFFFF" />
          <Text style={styles.primaryButtonText}>Import Book</Text>
        </Pressable>
        <Pressable
          style={[styles.emptyButton, styles.secondaryButton]}
          onPress={handleAddSampleBook}
        >
          <Ionicons name="document-text" size={20} color="#FF0000" />
          <Text style={styles.secondaryButtonText}>Add Sample</Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Library</Text>
          <View style={styles.headerActions}>
            <Pressable
              style={styles.headerButton}
              onPress={() => setShowSortModal(true)}
            >
              <Ionicons name="funnel-outline" size={22} color="#FFFFFF" />
            </Pressable>
            <Pressable style={styles.headerButton} onPress={handleImportBook}>
              <Ionicons name="add" size={26} color="#FFFFFF" />
            </Pressable>
          </View>
        </View>

        {/* Sort indicator */}
        {books.length > 0 && (
          <Pressable
            style={styles.sortIndicator}
            onPress={() => setShowSortModal(true)}
          >
            <Text style={styles.sortText}>
              Sorted by:{' '}
              {sortBy === 'recent'
                ? 'Recently Read'
                : sortBy === 'title'
                ? 'Title'
                : 'Progress'}
            </Text>
            <Ionicons name="chevron-down" size={16} color="#888888" />
          </Pressable>
        )}

        {/* Book list */}
        <FlatList
          data={sortedBooks}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <BookCard
              book={item}
              progress={progress[item.id]}
              onPress={() => handleBookPress(item)}
              onLongPress={() => handleBookLongPress(item)}
            />
          )}
          ListEmptyComponent={renderEmptyList}
          contentContainerStyle={
            sortedBooks.length === 0 ? styles.emptyListContainer : styles.listContent
          }
          showsVerticalScrollIndicator={false}
        />

        {/* Floating action button */}
        {books.length > 0 && (
          <Pressable style={styles.fab} onPress={handleImportBook}>
            <Ionicons name="add" size={28} color="#FFFFFF" />
          </Pressable>
        )}
      </View>

      {/* Sort modal */}
      <Modal
        visible={showSortModal}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setShowSortModal(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowSortModal(false)}
        >
          <View style={styles.sortModalContent}>
            <Text style={styles.sortModalTitle}>Sort by</Text>
            {[
              { key: 'recent' as SortOption, label: 'Recently Read', icon: 'time' },
              { key: 'title' as SortOption, label: 'Title', icon: 'text' },
              { key: 'progress' as SortOption, label: 'Progress', icon: 'trending-up' },
            ].map((option) => (
              <Pressable
                key={option.key}
                style={[
                  styles.sortOption,
                  sortBy === option.key && styles.sortOptionActive,
                ]}
                onPress={() => handleSortChange(option.key)}
              >
                <Ionicons
                  name={option.icon as any}
                  size={20}
                  color={sortBy === option.key ? '#FF0000' : '#888888'}
                />
                <Text
                  style={[
                    styles.sortOptionText,
                    sortBy === option.key && styles.sortOptionTextActive,
                  ]}
                >
                  {option.label}
                </Text>
                {sortBy === option.key && (
                  <Ionicons name="checkmark" size={20} color="#FF0000" />
                )}
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#000000',
  },
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  headerActions: {
    flexDirection: 'row',
  },
  headerButton: {
    padding: 8,
    marginLeft: 8,
  },
  sortIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  sortText: {
    fontSize: 13,
    color: '#888888',
    marginRight: 4,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  emptyListContainer: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    marginTop: 20,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#888888',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 32,
  },
  emptyActions: {
    width: '100%',
  },
  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 10,
    marginBottom: 12,
  },
  primaryButton: {
    backgroundColor: '#FF0000',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#333333',
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 8,
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF0000',
    marginLeft: 8,
  },
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FF0000',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#FF0000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sortModalContent: {
    backgroundColor: '#111111',
    borderRadius: 16,
    padding: 20,
    width: '80%',
    maxWidth: 300,
  },
  sortModalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 16,
    textAlign: 'center',
  },
  sortOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 4,
  },
  sortOptionActive: {
    backgroundColor: '#1a1a1a',
  },
  sortOptionText: {
    flex: 1,
    fontSize: 16,
    color: '#FFFFFF',
    marginLeft: 12,
  },
  sortOptionTextActive: {
    color: '#FF0000',
    fontWeight: '500',
  },
});

export default LibraryScreen;
