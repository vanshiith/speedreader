import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Modal,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { QuizQuestion } from '../types';

interface ComprehensionQuizProps {
  visible: boolean;
  questions: QuizQuestion[];
  onComplete: (score: number, total: number) => void;
  onClose: () => void;
}

export const ComprehensionQuiz: React.FC<ComprehensionQuizProps> = ({
  visible,
  questions,
  onComplete,
  onClose,
}) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [showFinalResult, setShowFinalResult] = useState(false);

  const currentQuestion = questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === questions.length - 1;

  const handleAnswerSelect = useCallback((index: number) => {
    if (showResult) return;
    setSelectedAnswer(index);
  }, [showResult]);

  const handleSubmit = useCallback(() => {
    if (selectedAnswer === null) return;

    setShowResult(true);

    if (selectedAnswer === currentQuestion.correctAnswer) {
      setCorrectCount((prev) => prev + 1);
    }
  }, [selectedAnswer, currentQuestion]);

  const handleNext = useCallback(() => {
    if (isLastQuestion) {
      setShowFinalResult(true);
      onComplete(
        correctCount + (selectedAnswer === currentQuestion.correctAnswer ? 1 : 0),
        questions.length
      );
    } else {
      setCurrentQuestionIndex((prev) => prev + 1);
      setSelectedAnswer(null);
      setShowResult(false);
    }
  }, [
    isLastQuestion,
    correctCount,
    selectedAnswer,
    currentQuestion,
    questions.length,
    onComplete,
  ]);

  const handleClose = useCallback(() => {
    // Reset state
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setCorrectCount(0);
    setShowFinalResult(false);
    onClose();
  }, [onClose]);

  const getAnswerStyle = (index: number) => {
    if (!showResult) {
      return selectedAnswer === index ? styles.answerSelected : styles.answer;
    }

    if (index === currentQuestion.correctAnswer) {
      return styles.answerCorrect;
    }

    if (index === selectedAnswer && index !== currentQuestion.correctAnswer) {
      return styles.answerIncorrect;
    }

    return styles.answer;
  };

  const getAnswerTextStyle = (index: number) => {
    if (!showResult) {
      return selectedAnswer === index
        ? styles.answerTextSelected
        : styles.answerText;
    }

    if (
      index === currentQuestion.correctAnswer ||
      (index === selectedAnswer && index !== currentQuestion.correctAnswer)
    ) {
      return styles.answerTextResult;
    }

    return styles.answerText;
  };

  if (!visible || questions.length === 0) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={handleClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable style={styles.closeButton} onPress={handleClose}>
            <Ionicons name="close" size={24} color="#FFFFFF" />
          </Pressable>
          <Text style={styles.headerTitle}>Comprehension Quiz</Text>
          <Text style={styles.questionCounter}>
            {currentQuestionIndex + 1}/{questions.length}
          </Text>
        </View>

        {/* Progress bar */}
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${((currentQuestionIndex + 1) / questions.length) * 100}%`,
              },
            ]}
          />
        </View>

        {showFinalResult ? (
          // Final result screen
          <View style={styles.finalResultContainer}>
            <View style={styles.resultIcon}>
              {correctCount >= questions.length * 0.7 ? (
                <Ionicons name="checkmark-circle" size={80} color="#00FF00" />
              ) : correctCount >= questions.length * 0.5 ? (
                <Ionicons name="alert-circle" size={80} color="#FFD700" />
              ) : (
                <Ionicons name="close-circle" size={80} color="#FF6666" />
              )}
            </View>

            <Text style={styles.finalResultTitle}>Quiz Complete!</Text>

            <Text style={styles.finalResultScore}>
              {correctCount} / {questions.length}
            </Text>

            <Text style={styles.finalResultPercentage}>
              {Math.round((correctCount / questions.length) * 100)}% Correct
            </Text>

            <Text style={styles.finalResultMessage}>
              {correctCount >= questions.length * 0.7
                ? "Excellent! You're comprehending well at this speed."
                : correctCount >= questions.length * 0.5
                ? 'Good effort! Consider slowing down slightly for better comprehension.'
                : 'Try reducing your reading speed to improve comprehension.'}
            </Text>

            <Pressable style={styles.doneButton} onPress={handleClose}>
              <Text style={styles.doneButtonText}>Done</Text>
            </Pressable>
          </View>
        ) : (
          // Question screen
          <ScrollView style={styles.content}>
            {/* Question */}
            <View style={styles.questionContainer}>
              <Text style={styles.questionText}>{currentQuestion.question}</Text>
            </View>

            {/* Passage reference if available */}
            {currentQuestion.passageReference && (
              <View style={styles.passageContainer}>
                <Text style={styles.passageLabel}>From the text:</Text>
                <Text style={styles.passageText}>
                  "{currentQuestion.passageReference}"
                </Text>
              </View>
            )}

            {/* Answers */}
            <View style={styles.answersContainer}>
              {currentQuestion.options.map((option, index) => (
                <Pressable
                  key={index}
                  style={getAnswerStyle(index)}
                  onPress={() => handleAnswerSelect(index)}
                  disabled={showResult}
                >
                  <View style={styles.answerLetter}>
                    <Text style={styles.answerLetterText}>
                      {String.fromCharCode(65 + index)}
                    </Text>
                  </View>
                  <Text style={getAnswerTextStyle(index)}>{option}</Text>
                  {showResult && index === currentQuestion.correctAnswer && (
                    <Ionicons
                      name="checkmark-circle"
                      size={20}
                      color="#00FF00"
                      style={styles.answerIcon}
                    />
                  )}
                  {showResult &&
                    index === selectedAnswer &&
                    index !== currentQuestion.correctAnswer && (
                      <Ionicons
                        name="close-circle"
                        size={20}
                        color="#FF6666"
                        style={styles.answerIcon}
                      />
                    )}
                </Pressable>
              ))}
            </View>

            {/* Action button */}
            <View style={styles.actionContainer}>
              {!showResult ? (
                <Pressable
                  style={[
                    styles.submitButton,
                    selectedAnswer === null && styles.submitButtonDisabled,
                  ]}
                  onPress={handleSubmit}
                  disabled={selectedAnswer === null}
                >
                  <Text style={styles.submitButtonText}>Check Answer</Text>
                </Pressable>
              ) : (
                <Pressable style={styles.nextButton} onPress={handleNext}>
                  <Text style={styles.nextButtonText}>
                    {isLastQuestion ? 'See Results' : 'Next Question'}
                  </Text>
                  <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
                </Pressable>
              )}
            </View>
          </ScrollView>
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 16,
  },
  closeButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  questionCounter: {
    fontSize: 14,
    color: '#888888',
  },
  progressBar: {
    height: 3,
    backgroundColor: '#333333',
    marginHorizontal: 20,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FF0000',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  questionContainer: {
    marginTop: 24,
    marginBottom: 20,
  },
  questionText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    lineHeight: 28,
  },
  passageContainer: {
    backgroundColor: '#111111',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderLeftWidth: 3,
    borderLeftColor: '#FF0000',
  },
  passageLabel: {
    fontSize: 12,
    color: '#888888',
    marginBottom: 8,
  },
  passageText: {
    fontSize: 14,
    color: '#CCCCCC',
    fontStyle: 'italic',
    lineHeight: 20,
  },
  answersContainer: {
    marginBottom: 24,
  },
  answer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#111111',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#222222',
  },
  answerSelected: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#FF0000',
  },
  answerCorrect: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0a1f0a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#00FF00',
  },
  answerIncorrect: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1f0a0a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#FF6666',
  },
  answerLetter: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#333333',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  answerLetterText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  answerText: {
    flex: 1,
    fontSize: 16,
    color: '#FFFFFF',
  },
  answerTextSelected: {
    flex: 1,
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  answerTextResult: {
    flex: 1,
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  answerIcon: {
    marginLeft: 8,
  },
  actionContainer: {
    paddingBottom: 40,
  },
  submitButton: {
    backgroundColor: '#FF0000',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: '#333333',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  nextButton: {
    flexDirection: 'row',
    backgroundColor: '#FF0000',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginRight: 8,
  },
  finalResultContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  resultIcon: {
    marginBottom: 24,
  },
  finalResultTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  finalResultScore: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FF0000',
    marginBottom: 8,
  },
  finalResultPercentage: {
    fontSize: 18,
    color: '#888888',
    marginBottom: 24,
  },
  finalResultMessage: {
    fontSize: 16,
    color: '#CCCCCC',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 40,
  },
  doneButton: {
    backgroundColor: '#FF0000',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 48,
  },
  doneButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

export default ComprehensionQuiz;
