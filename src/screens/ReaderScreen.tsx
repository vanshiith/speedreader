import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  SafeAreaView,
  Modal,
  StatusBar,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { RSVPDisplay } from '../components/RSVPDisplay';
import { SpeedControl } from '../components/SpeedControl';
import { ProgressBar } from '../components/ProgressBar';
import { ComprehensionQuiz } from '../components/ComprehensionQuiz';
import { useReadingStore } from '../stores/readingStore';
import { useLibraryStore } from '../stores/libraryStore';
import { useSettingsStore } from '../stores/settingsStore';
import { generateQuizQuestions, getComprehensionFeedback } from '../services/quizGenerator';
import { RootTabParamList, QuizQuestion } from '../types';

type ReaderScreenRouteProp = RouteProp<RootTabParamList, 'Reader'>;

export const ReaderScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<ReaderScreenRouteProp>();
  const [showControls, setShowControls] = useState(true);
  const [showSpeedModal, setShowSpeedModal] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);

  const {
    words,
    currentWordIndex,
    isPlaying,
    wpm,
    togglePlaying,
    setPlaying,
    previousWord,
    nextWord,
    resetReading,
    setCurrentWordIndex,
  } = useReadingStore();

  const { getBook, saveProgress, updateLastRead } = useLibraryStore();
  const { showProgress, enableQuizzes } = useSettingsStore();

  const bookId = route.params?.bookId;
  const book = bookId ? getBook(bookId) : null;

  // Save progress periodically
  useEffect(() => {
    if (bookId && words.length > 0) {
      const interval = setInterval(() => {
        saveProgress(bookId, currentWordIndex, words.length);
      }, 5000); // Save every 5 seconds

      return () => clearInterval(interval);
    }
  }, [bookId, currentWordIndex, words.length, saveProgress]);

  // Update last read time when starting
  useEffect(() => {
    if (bookId) {
      updateLastRead(bookId);
    }
  }, [bookId, updateLastRead]);

  // Hide controls after a delay when playing
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPlaying) {
      timer = setTimeout(() => setShowControls(false), 3000);
    } else {
      setShowControls(true);
    }
    return () => clearTimeout(timer);
  }, [isPlaying]);

  const handleScreenPress = useCallback(() => {
    if (isPlaying) {
      setShowControls(true);
    }
  }, [isPlaying]);

  const handleComplete = useCallback(() => {
    setShowControls(true);

    if (enableQuizzes) {
      // Generate quiz questions
      const questions = generateQuizQuestions(words.join(' '), 3);
      setQuizQuestions(questions);
      setShowQuiz(true);
    } else {
      Alert.alert(
        'Reading Complete!',
        `Congratulations! You've finished reading at ${wpm} WPM.`,
        [{ text: 'OK' }]
      );
    }
  }, [enableQuizzes, words, wpm]);

  const handleQuizComplete = useCallback(
    (score: number, total: number) => {
      const feedback = getComprehensionFeedback(score, total);

      // Show feedback alert after quiz closes
      setTimeout(() => {
        Alert.alert(
          feedback.message,
          `${feedback.percentage}% correct\n\n${feedback.suggestion}`,
          [{ text: 'OK' }]
        );
      }, 500);
    },
    []
  );

  const handleQuizClose = useCallback(() => {
    setShowQuiz(false);
    setQuizQuestions([]);
  }, []);

  const handleBack = useCallback(() => {
    setPlaying(false);
    if (bookId && words.length > 0) {
      saveProgress(bookId, currentWordIndex, words.length);
    }
    navigation.goBack();
  }, [navigation, setPlaying, bookId, words.length, currentWordIndex, saveProgress]);

  const handleRestart = useCallback(() => {
    resetReading();
  }, [resetReading]);

  const handleSkipBack = useCallback(() => {
    const newIndex = Math.max(0, currentWordIndex - 10);
    setCurrentWordIndex(newIndex);
  }, [currentWordIndex, setCurrentWordIndex]);

  const handleSkipForward = useCallback(() => {
    const newIndex = Math.min(words.length - 1, currentWordIndex + 10);
    setCurrentWordIndex(newIndex);
  }, [currentWordIndex, words.length, setCurrentWordIndex]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      <Pressable style={styles.container} onPress={handleScreenPress}>
        {/* Top bar */}
        {showControls && (
          <View style={styles.topBar}>
            <Pressable style={styles.backButton} onPress={handleBack}>
              <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
            </Pressable>

            {book && (
              <View style={styles.bookInfo}>
                <Text style={styles.bookTitle} numberOfLines={1}>
                  {book.title}
                </Text>
              </View>
            )}

            <Pressable
              style={styles.speedButton}
              onPress={() => setShowSpeedModal(true)}
            >
              <Text style={styles.speedText}>{wpm}</Text>
              <Text style={styles.wpmLabel}>WPM</Text>
            </Pressable>
          </View>
        )}

        {/* Progress bar */}
        {showControls && showProgress && words.length > 0 && (
          <View style={styles.progressContainer}>
            <ProgressBar showPercentage={true} showWordCount={true} height={3} />
          </View>
        )}

        {/* Main RSVP display */}
        <RSVPDisplay onComplete={handleComplete} />

        {/* Bottom controls */}
        {showControls && words.length > 0 && (
          <View style={styles.bottomControls}>
            {/* Playback controls */}
            <View style={styles.playbackControls}>
              <Pressable style={styles.controlButton} onPress={handleRestart}>
                <Ionicons name="refresh" size={24} color="#888888" />
              </Pressable>

              <Pressable style={styles.controlButton} onPress={handleSkipBack}>
                <Ionicons name="play-back" size={28} color="#FFFFFF" />
              </Pressable>

              <Pressable style={styles.playButton} onPress={togglePlaying}>
                <Ionicons
                  name={isPlaying ? 'pause' : 'play'}
                  size={36}
                  color="#000000"
                />
              </Pressable>

              <Pressable style={styles.controlButton} onPress={handleSkipForward}>
                <Ionicons name="play-forward" size={28} color="#FFFFFF" />
              </Pressable>

              <Pressable
                style={styles.controlButton}
                onPress={() => setShowSpeedModal(true)}
              >
                <Ionicons name="speedometer" size={24} color="#888888" />
              </Pressable>
            </View>

            {/* Compact speed control */}
            <View style={styles.compactSpeedContainer}>
              <SpeedControl compact />
            </View>
          </View>
        )}
      </Pressable>

      {/* Speed control modal */}
      <Modal
        visible={showSpeedModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowSpeedModal(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowSpeedModal(false)}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Reading Speed</Text>
              <Pressable onPress={() => setShowSpeedModal(false)}>
                <Ionicons name="close" size={24} color="#FFFFFF" />
              </Pressable>
            </View>
            <SpeedControl />
          </View>
        </Pressable>
      </Modal>

      {/* Comprehension quiz */}
      <ComprehensionQuiz
        visible={showQuiz}
        questions={quizQuestions}
        onComplete={handleQuizComplete}
        onClose={handleQuizClose}
      />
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
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  backButton: {
    padding: 8,
  },
  bookInfo: {
    flex: 1,
    marginHorizontal: 16,
  },
  bookTitle: {
    fontSize: 14,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  speedButton: {
    alignItems: 'center',
    padding: 8,
  },
  speedText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FF0000',
  },
  wpmLabel: {
    fontSize: 10,
    color: '#888888',
  },
  progressContainer: {
    position: 'absolute',
    top: 60,
    left: 16,
    right: 16,
    zIndex: 10,
  },
  bottomControls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingBottom: 30,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  playbackControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  controlButton: {
    padding: 12,
    marginHorizontal: 8,
  },
  playButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 16,
  },
  compactSpeedContainer: {
    marginTop: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#000000',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

export default ReaderScreen;
