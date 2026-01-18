import React, { useEffect, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, Dimensions } from 'react-native';
import { processWordForDisplay, calculateWordDuration } from '../utils/orpCalculator';
import { useReadingStore } from '../stores/readingStore';
import { useSettingsStore } from '../stores/settingsStore';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface RSVPDisplayProps {
  onComplete?: () => void;
}

export const RSVPDisplay: React.FC<RSVPDisplayProps> = ({ onComplete }) => {
  const {
    words,
    currentWordIndex,
    isPlaying,
    wpm,
    nextWord,
    togglePlaying,
  } = useReadingStore();

  const {
    fontSize,
    pauseOnPunctuation,
    punctuationDelay,
  } = useSettingsStore();

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const currentWord = words[currentWordIndex] || '';
  const wordDisplay = processWordForDisplay(currentWord);

  // Handle auto-advance when playing
  useEffect(() => {
    if (isPlaying && words.length > 0) {
      const duration = pauseOnPunctuation
        ? calculateWordDuration(wpm, currentWord, punctuationDelay)
        : (60 / wpm) * 1000;

      timerRef.current = setTimeout(() => {
        if (currentWordIndex < words.length - 1) {
          nextWord();
        } else {
          // Reached the end
          togglePlaying();
          onComplete?.();
        }
      }, duration);

      return () => {
        if (timerRef.current) {
          clearTimeout(timerRef.current);
        }
      };
    }
  }, [
    isPlaying,
    currentWordIndex,
    wpm,
    words,
    currentWord,
    pauseOnPunctuation,
    punctuationDelay,
    nextWord,
    togglePlaying,
    onComplete,
  ]);

  const handlePress = useCallback(() => {
    if (words.length > 0) {
      togglePlaying();
    }
  }, [words.length, togglePlaying]);

  if (words.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={[styles.placeholderText, { fontSize: fontSize * 0.5 }]}>
          No text loaded
        </Text>
        <Text style={styles.hintText}>
          Go to Library to add a book
        </Text>
      </View>
    );
  }

  return (
    <Pressable style={styles.container} onPress={handlePress}>
      <View style={styles.wordContainer}>
        {/* Guide line for ORP alignment */}
        <View style={styles.guideLine} />

        {/* Word display with ORP highlighting */}
        <View style={styles.wordRow}>
          <Text style={[styles.wordText, styles.beforeORP, { fontSize }]}>
            {wordDisplay.beforeORP}
          </Text>
          <Text style={[styles.wordText, styles.orpLetter, { fontSize }]}>
            {wordDisplay.orpLetter}
          </Text>
          <Text style={[styles.wordText, styles.afterORP, { fontSize }]}>
            {wordDisplay.afterORP}
          </Text>
        </View>

        {/* Guide line below */}
        <View style={styles.guideLine} />
      </View>

      {/* Play/Pause indicator */}
      <View style={styles.statusContainer}>
        <Text style={styles.statusText}>
          {isPlaying ? 'Tap to pause' : 'Tap to start'}
        </Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  wordContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  guideLine: {
    width: 2,
    height: 20,
    backgroundColor: '#333333',
    marginVertical: 10,
  },
  wordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordText: {
    fontFamily: 'monospace',
    fontWeight: '600',
    letterSpacing: 2,
  },
  beforeORP: {
    color: '#FFFFFF',
    textAlign: 'right',
  },
  orpLetter: {
    color: '#FF0000', // Red anchor letter
  },
  afterORP: {
    color: '#FFFFFF',
    textAlign: 'left',
  },
  placeholderText: {
    color: '#666666',
    textAlign: 'center',
  },
  hintText: {
    color: '#444444',
    fontSize: 16,
    marginTop: 20,
    textAlign: 'center',
  },
  statusContainer: {
    position: 'absolute',
    bottom: 100,
  },
  statusText: {
    color: '#666666',
    fontSize: 14,
  },
});

export default RSVPDisplay;
