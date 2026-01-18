// Book types
export interface Book {
  id: string;
  title: string;
  author: string | null;
  filePath: string;
  fileType: 'epub' | 'pdf';
  coverImage: string | null;
  totalWords: number;
  addedAt: number;
  lastReadAt: number | null;
}

// Reading progress
export interface ReadingProgress {
  id: string;
  bookId: string;
  position: string; // CFI for EPUB or word index as string
  wordIndex: number;
  percentage: number;
  updatedAt: number;
}

// Reading session for analytics
export interface ReadingSession {
  id: string;
  bookId: string;
  startedAt: number;
  endedAt: number | null;
  wordsRead: number;
  avgWpm: number;
}

// Quiz types
export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  passageReference?: string;
}

export interface QuizResult {
  id: string;
  sessionId: string;
  totalQuestions: number;
  correctAnswers: number;
  completedAt: number;
}

// Settings
export interface UserSettings {
  defaultWpm: number;
  fontSize: number;
  pauseOnPunctuation: boolean;
  punctuationDelay: number; // multiplier for pause duration
  showProgress: boolean;
  enableQuizzes: boolean;
}

// RSVP display types
export interface WordDisplay {
  word: string;
  orpIndex: number; // index of the anchor letter
  beforeORP: string;
  orpLetter: string;
  afterORP: string;
}

// Navigation types
export type RootTabParamList = {
  Home: undefined;
  Library: undefined;
  Reader: { bookId?: string };
  Settings: undefined;
};

// Reading state
export interface ReadingState {
  currentBook: Book | null;
  words: string[];
  currentWordIndex: number;
  isPlaying: boolean;
  wpm: number;
  sessionStartTime: number | null;
  wordsReadInSession: number;
}
