import React from 'react';
import { View, Text, StyleSheet, Pressable, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Book, ReadingProgress } from '../types';
import { estimateReadingTime } from '../services/textProcessor';
import { useSettingsStore } from '../stores/settingsStore';

interface BookCardProps {
  book: Book;
  progress?: ReadingProgress;
  onPress: () => void;
  onLongPress?: () => void;
}

export const BookCard: React.FC<BookCardProps> = ({
  book,
  progress,
  onPress,
  onLongPress,
}) => {
  const { defaultWpm } = useSettingsStore();
  const progressPercentage = progress?.percentage || 0;
  const remainingWords = book.totalWords - (progress?.wordIndex || 0);
  const estimatedTime = estimateReadingTime(remainingWords, defaultWpm);

  return (
    <Pressable
      style={styles.container}
      onPress={onPress}
      onLongPress={onLongPress}
    >
      {/* Book cover or placeholder */}
      <View style={styles.coverContainer}>
        {book.coverImage ? (
          <Image source={{ uri: book.coverImage }} style={styles.cover} />
        ) : (
          <View style={styles.coverPlaceholder}>
            <Ionicons
              name={book.fileType === 'epub' ? 'book' : 'document-text'}
              size={32}
              color="#666666"
            />
          </View>
        )}

        {/* File type badge */}
        <View style={styles.typeBadge}>
          <Text style={styles.typeBadgeText}>
            {book.fileType.toUpperCase()}
          </Text>
        </View>
      </View>

      {/* Book info */}
      <View style={styles.infoContainer}>
        <Text style={styles.title} numberOfLines={2}>
          {book.title}
        </Text>

        {book.author && (
          <Text style={styles.author} numberOfLines={1}>
            {book.author}
          </Text>
        )}

        {/* Progress bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${progressPercentage}%` },
              ]}
            />
          </View>
          <Text style={styles.progressText}>
            {Math.round(progressPercentage)}%
          </Text>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.stat}>
            <Ionicons name="time-outline" size={12} color="#666666" />
            <Text style={styles.statText}>{estimatedTime} left</Text>
          </View>
          <View style={styles.stat}>
            <Ionicons name="text-outline" size={12} color="#666666" />
            <Text style={styles.statText}>
              {book.totalWords.toLocaleString()} words
            </Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#111111',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#222222',
  },
  coverContainer: {
    position: 'relative',
    marginRight: 12,
  },
  cover: {
    width: 70,
    height: 100,
    borderRadius: 6,
    backgroundColor: '#222222',
  },
  coverPlaceholder: {
    width: 70,
    height: 100,
    borderRadius: 6,
    backgroundColor: '#222222',
    justifyContent: 'center',
    alignItems: 'center',
  },
  typeBadge: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    backgroundColor: '#FF0000',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
  },
  typeBadgeText: {
    fontSize: 8,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  infoContainer: {
    flex: 1,
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  author: {
    fontSize: 13,
    color: '#888888',
    marginBottom: 8,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressTrack: {
    flex: 1,
    height: 4,
    backgroundColor: '#333333',
    borderRadius: 2,
    overflow: 'hidden',
    marginRight: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FF0000',
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    color: '#888888',
    width: 35,
    textAlign: 'right',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    fontSize: 11,
    color: '#666666',
    marginLeft: 4,
  },
});

export default BookCard;
