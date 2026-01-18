import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useReadingStore } from '../stores/readingStore';
import { calculateProgress } from '../services/textProcessor';

interface ProgressBarProps {
  showPercentage?: boolean;
  showWordCount?: boolean;
  height?: number;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  showPercentage = true,
  showWordCount = false,
  height = 4,
}) => {
  const { words, currentWordIndex } = useReadingStore();

  const progress = calculateProgress(currentWordIndex, words.length);

  return (
    <View style={styles.container}>
      {/* Progress bar track */}
      <View style={[styles.track, { height }]}>
        <View
          style={[
            styles.fill,
            {
              width: `${progress}%`,
              height,
            },
          ]}
        />
      </View>

      {/* Progress info */}
      <View style={styles.infoContainer}>
        {showPercentage && (
          <Text style={styles.percentageText}>{progress}%</Text>
        )}
        {showWordCount && (
          <Text style={styles.wordCountText}>
            {currentWordIndex + 1} / {words.length} words
          </Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  track: {
    backgroundColor: '#333333',
    borderRadius: 2,
    overflow: 'hidden',
  },
  fill: {
    backgroundColor: '#FF0000',
    borderRadius: 2,
  },
  infoContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  percentageText: {
    fontSize: 12,
    color: '#888888',
  },
  wordCountText: {
    fontSize: 12,
    color: '#888888',
  },
});

export default ProgressBar;
