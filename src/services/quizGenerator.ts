import { QuizQuestion } from '../types';
import { generateUUID } from '../utils/uuid';

/**
 * Simple quiz generator for comprehension testing.
 * In a production app, this could use AI/ML for better question generation.
 */

// Sample questions database for the demo text (IDs generated at runtime)
function getSampleQuestions(): QuizQuestion[] {
  return [
    {
      id: generateUUID(),
      question: 'What is RSVP in the context of speed reading?',
      options: [
        'Rapid Serial Visual Presentation',
        'Reading Speed Variable Practice',
        'Responsive Serial Vision Processing',
        'Regular Speed Vision Practice',
      ],
      correctAnswer: 0,
      passageReference:
        'Speed reading is a collection of methods aimed at increasing rates of reading...',
    },
    {
      id: generateUUID(),
      question: 'What technique involves taking in multiple words at once?',
      options: [
        'Subvocalization',
        'Chunking',
        'Scanning',
        'Regression',
      ],
      correctAnswer: 1,
      passageReference:
        'Instead of reading word by word, speed readers learn to read groups of words...',
    },
    {
      id: generateUUID(),
      question: 'What is subvocalization?',
      options: [
        'Reading out loud',
        'Skipping words while reading',
        'Pronouncing each word in your head as you read',
        'Reading with background music',
      ],
      correctAnswer: 2,
      passageReference:
        'Subvocalization is the habit of pronouncing each word in your head as you read.',
    },
    {
      id: generateUUID(),
      question: 'What is the average reading speed for adults according to the text?',
      options: [
        '100 to 150 words per minute',
        '200 to 300 words per minute',
        '400 to 500 words per minute',
        '600 to 700 words per minute',
      ],
      correctAnswer: 1,
      passageReference:
        'Research shows that the average adult reads at about 200 to 300 words per minute.',
    },
    {
      id: generateUUID(),
      question:
        'What speeds can trained speed readers achieve while maintaining good comprehension?',
      options: [
        '200 to 300 words per minute',
        '300 to 400 words per minute',
        '400 to 700 words per minute',
        '1000+ words per minute',
      ],
      correctAnswer: 2,
      passageReference:
        'With practice, speed readers can achieve rates of 400 to 700 words per minute...',
    },
    {
      id: generateUUID(),
      question: 'How long should daily speed reading practice sessions be?',
      options: [
        '5 to 10 minutes',
        '15 to 30 minutes',
        '45 to 60 minutes',
        '2 hours or more',
      ],
      correctAnswer: 1,
      passageReference:
        'Regular training sessions, even just 15 to 30 minutes per day...',
    },
    {
      id: generateUUID(),
      question:
        'According to the text, what happens if you read faster than your brain can process?',
      options: [
        'You become a better reader',
        'It defeats the purpose of reading',
        'Your comprehension improves',
        'You save more time',
      ],
      correctAnswer: 1,
      passageReference:
        'Reading faster than your brain can process information defeats the purpose of reading.',
    },
    {
      id: generateUUID(),
      question: 'What is the main goal of speed reading training?',
      options: [
        'To read as fast as possible',
        'To eliminate all subvocalization',
        'To optimize the balance between speed and comprehension',
        'To read thousands of words per minute',
      ],
      correctAnswer: 2,
      passageReference:
        'The goal of speed reading training is to optimize this balance...',
    },
  ];
}

/**
 * Generate quiz questions for a given text passage.
 * For the MVP, we use pre-defined questions.
 * In production, this could use NLP/AI for dynamic question generation.
 */
export function generateQuizQuestions(
  _text: string,
  count: number = 3
): QuizQuestion[] {
  // Get fresh questions with new IDs each time
  const questions = getSampleQuestions();
  // Shuffle and select random questions
  const shuffled = [...questions].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

/**
 * Generate a simple recall question from keywords in the text.
 * This is a basic implementation for demonstration.
 */
export function generateRecallQuestion(
  words: string[],
  startIndex: number,
  endIndex: number
): QuizQuestion | null {
  // Extract the passage
  const passage = words.slice(startIndex, endIndex).join(' ');

  // Find potential keywords (words longer than 5 characters, not common words)
  const commonWords = new Set([
    'about',
    'after',
    'again',
    'being',
    'between',
    'could',
    'during',
    'first',
    'found',
    'great',
    'people',
    'should',
    'their',
    'there',
    'these',
    'thing',
    'think',
    'those',
    'under',
    'where',
    'which',
    'while',
    'would',
    'years',
  ]);

  const keywords = words
    .slice(startIndex, endIndex)
    .filter(
      (word) =>
        word.length > 5 &&
        !commonWords.has(word.toLowerCase()) &&
        /^[a-zA-Z]+$/.test(word)
    );

  if (keywords.length === 0) return null;

  const keyword = keywords[Math.floor(Math.random() * keywords.length)];

  // Create a simple fill-in question
  return {
    id: generateUUID(),
    question: `Which of the following words appeared in the passage you just read?`,
    options: [
      keyword,
      'elephant', // Decoy
      'quantum', // Decoy
      'symphony', // Decoy
    ].sort(() => Math.random() - 0.5),
    correctAnswer: 0,
    passageReference: passage.substring(0, 100) + '...',
  };
}

/**
 * Calculate comprehension score and provide feedback.
 */
export function getComprehensionFeedback(
  score: number,
  total: number
): {
  percentage: number;
  rating: 'excellent' | 'good' | 'fair' | 'poor';
  message: string;
  suggestion: string;
} {
  const percentage = Math.round((score / total) * 100);

  if (percentage >= 80) {
    return {
      percentage,
      rating: 'excellent',
      message: 'Excellent comprehension!',
      suggestion:
        "You can try increasing your reading speed slightly to challenge yourself.",
    };
  }

  if (percentage >= 60) {
    return {
      percentage,
      rating: 'good',
      message: 'Good comprehension!',
      suggestion:
        'This is a comfortable pace. Keep practicing to maintain comprehension at higher speeds.',
    };
  }

  if (percentage >= 40) {
    return {
      percentage,
      rating: 'fair',
      message: 'Fair comprehension.',
      suggestion:
        'Consider slowing down your reading speed by 25-50 WPM to improve understanding.',
    };
  }

  return {
    percentage,
    rating: 'poor',
    message: 'Comprehension needs improvement.',
    suggestion:
      'Try reducing your reading speed significantly. Focus on understanding before speed.',
  };
}
