import * as SQLite from 'expo-sqlite';
import { Book, ReadingProgress, ReadingSession, QuizResult } from '../types';

const DATABASE_NAME = 'speedreader.db';

let db: SQLite.SQLiteDatabase | null = null;

/**
 * Initialize the database and create tables
 */
export async function initDatabase(): Promise<void> {
  try {
    db = await SQLite.openDatabaseAsync(DATABASE_NAME);

    // Create tables
    await db.execAsync(`
      PRAGMA journal_mode = WAL;

      CREATE TABLE IF NOT EXISTS books (
        id TEXT PRIMARY KEY NOT NULL,
        title TEXT NOT NULL,
        author TEXT,
        file_path TEXT NOT NULL,
        file_type TEXT NOT NULL,
        cover_image TEXT,
        total_words INTEGER DEFAULT 0,
        added_at INTEGER NOT NULL,
        last_read_at INTEGER
      );

      CREATE TABLE IF NOT EXISTS book_content (
        id TEXT PRIMARY KEY NOT NULL,
        book_id TEXT NOT NULL,
        content TEXT NOT NULL,
        FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS progress (
        id TEXT PRIMARY KEY NOT NULL,
        book_id TEXT NOT NULL,
        position TEXT NOT NULL,
        word_index INTEGER NOT NULL,
        percentage REAL NOT NULL,
        updated_at INTEGER NOT NULL,
        FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY NOT NULL,
        book_id TEXT NOT NULL,
        started_at INTEGER NOT NULL,
        ended_at INTEGER,
        words_read INTEGER DEFAULT 0,
        avg_wpm INTEGER DEFAULT 0,
        FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS quiz_results (
        id TEXT PRIMARY KEY NOT NULL,
        session_id TEXT NOT NULL,
        total_questions INTEGER NOT NULL,
        correct_answers INTEGER NOT NULL,
        completed_at INTEGER NOT NULL,
        FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_progress_book_id ON progress(book_id);
      CREATE INDEX IF NOT EXISTS idx_sessions_book_id ON sessions(book_id);
      CREATE INDEX IF NOT EXISTS idx_books_last_read ON books(last_read_at);
    `);

    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Failed to initialize database:', error);
    throw error;
  }
}

/**
 * Get database instance
 */
export function getDatabase(): SQLite.SQLiteDatabase {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return db;
}

// Book operations

export async function insertBook(book: Book): Promise<void> {
  const database = getDatabase();
  await database.runAsync(
    `INSERT INTO books (id, title, author, file_path, file_type, cover_image, total_words, added_at, last_read_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      book.id,
      book.title,
      book.author,
      book.filePath,
      book.fileType,
      book.coverImage,
      book.totalWords,
      book.addedAt,
      book.lastReadAt,
    ]
  );
}

export async function updateBook(
  bookId: string,
  updates: Partial<Book>
): Promise<void> {
  const database = getDatabase();
  const fields: string[] = [];
  const values: (string | number | null)[] = [];

  if (updates.title !== undefined) {
    fields.push('title = ?');
    values.push(updates.title);
  }
  if (updates.author !== undefined) {
    fields.push('author = ?');
    values.push(updates.author);
  }
  if (updates.lastReadAt !== undefined) {
    fields.push('last_read_at = ?');
    values.push(updates.lastReadAt);
  }
  if (updates.totalWords !== undefined) {
    fields.push('total_words = ?');
    values.push(updates.totalWords);
  }

  if (fields.length > 0) {
    values.push(bookId);
    await database.runAsync(
      `UPDATE books SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
  }
}

export async function deleteBook(bookId: string): Promise<void> {
  const database = getDatabase();
  await database.runAsync('DELETE FROM books WHERE id = ?', [bookId]);
}

export async function getAllBooks(): Promise<Book[]> {
  const database = getDatabase();
  const rows = await database.getAllAsync<{
    id: string;
    title: string;
    author: string | null;
    file_path: string;
    file_type: string;
    cover_image: string | null;
    total_words: number;
    added_at: number;
    last_read_at: number | null;
  }>('SELECT * FROM books ORDER BY last_read_at DESC NULLS LAST, added_at DESC');

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    author: row.author,
    filePath: row.file_path,
    fileType: row.file_type as 'epub' | 'pdf',
    coverImage: row.cover_image,
    totalWords: row.total_words,
    addedAt: row.added_at,
    lastReadAt: row.last_read_at,
  }));
}

export async function getBookById(bookId: string): Promise<Book | null> {
  const database = getDatabase();
  const row = await database.getFirstAsync<{
    id: string;
    title: string;
    author: string | null;
    file_path: string;
    file_type: string;
    cover_image: string | null;
    total_words: number;
    added_at: number;
    last_read_at: number | null;
  }>('SELECT * FROM books WHERE id = ?', [bookId]);

  if (!row) return null;

  return {
    id: row.id,
    title: row.title,
    author: row.author,
    filePath: row.file_path,
    fileType: row.file_type as 'epub' | 'pdf',
    coverImage: row.cover_image,
    totalWords: row.total_words,
    addedAt: row.added_at,
    lastReadAt: row.last_read_at,
  };
}

// Book content operations

export async function saveBookContent(bookId: string, content: string): Promise<void> {
  const database = getDatabase();
  const id = `content_${bookId}`;

  await database.runAsync(
    `INSERT OR REPLACE INTO book_content (id, book_id, content) VALUES (?, ?, ?)`,
    [id, bookId, content]
  );
}

export async function getBookContent(bookId: string): Promise<string | null> {
  const database = getDatabase();
  const row = await database.getFirstAsync<{ content: string }>(
    'SELECT content FROM book_content WHERE book_id = ?',
    [bookId]
  );
  return row?.content || null;
}

// Progress operations

export async function saveProgress(progress: ReadingProgress): Promise<void> {
  const database = getDatabase();
  await database.runAsync(
    `INSERT OR REPLACE INTO progress (id, book_id, position, word_index, percentage, updated_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      progress.id,
      progress.bookId,
      progress.position,
      progress.wordIndex,
      progress.percentage,
      progress.updatedAt,
    ]
  );
}

export async function getProgress(bookId: string): Promise<ReadingProgress | null> {
  const database = getDatabase();
  const row = await database.getFirstAsync<{
    id: string;
    book_id: string;
    position: string;
    word_index: number;
    percentage: number;
    updated_at: number;
  }>('SELECT * FROM progress WHERE book_id = ? ORDER BY updated_at DESC LIMIT 1', [
    bookId,
  ]);

  if (!row) return null;

  return {
    id: row.id,
    bookId: row.book_id,
    position: row.position,
    wordIndex: row.word_index,
    percentage: row.percentage,
    updatedAt: row.updated_at,
  };
}

export async function getAllProgress(): Promise<Record<string, ReadingProgress>> {
  const database = getDatabase();
  const rows = await database.getAllAsync<{
    id: string;
    book_id: string;
    position: string;
    word_index: number;
    percentage: number;
    updated_at: number;
  }>('SELECT * FROM progress');

  const progressMap: Record<string, ReadingProgress> = {};
  for (const row of rows) {
    progressMap[row.book_id] = {
      id: row.id,
      bookId: row.book_id,
      position: row.position,
      wordIndex: row.word_index,
      percentage: row.percentage,
      updatedAt: row.updated_at,
    };
  }
  return progressMap;
}

// Session operations

export async function createSession(session: ReadingSession): Promise<void> {
  const database = getDatabase();
  await database.runAsync(
    `INSERT INTO sessions (id, book_id, started_at, ended_at, words_read, avg_wpm)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      session.id,
      session.bookId,
      session.startedAt,
      session.endedAt,
      session.wordsRead,
      session.avgWpm,
    ]
  );
}

export async function updateSession(
  sessionId: string,
  updates: Partial<ReadingSession>
): Promise<void> {
  const database = getDatabase();
  const fields: string[] = [];
  const values: (string | number | null)[] = [];

  if (updates.endedAt !== undefined) {
    fields.push('ended_at = ?');
    values.push(updates.endedAt);
  }
  if (updates.wordsRead !== undefined) {
    fields.push('words_read = ?');
    values.push(updates.wordsRead);
  }
  if (updates.avgWpm !== undefined) {
    fields.push('avg_wpm = ?');
    values.push(updates.avgWpm);
  }

  if (fields.length > 0) {
    values.push(sessionId);
    await database.runAsync(
      `UPDATE sessions SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
  }
}

export async function getSessionsByBookId(bookId: string): Promise<ReadingSession[]> {
  const database = getDatabase();
  const rows = await database.getAllAsync<{
    id: string;
    book_id: string;
    started_at: number;
    ended_at: number | null;
    words_read: number;
    avg_wpm: number;
  }>('SELECT * FROM sessions WHERE book_id = ? ORDER BY started_at DESC', [bookId]);

  return rows.map((row) => ({
    id: row.id,
    bookId: row.book_id,
    startedAt: row.started_at,
    endedAt: row.ended_at,
    wordsRead: row.words_read,
    avgWpm: row.avg_wpm,
  }));
}

// Quiz results operations

export async function saveQuizResult(result: QuizResult): Promise<void> {
  const database = getDatabase();
  await database.runAsync(
    `INSERT INTO quiz_results (id, session_id, total_questions, correct_answers, completed_at)
     VALUES (?, ?, ?, ?, ?)`,
    [
      result.id,
      result.sessionId,
      result.totalQuestions,
      result.correctAnswers,
      result.completedAt,
    ]
  );
}

export async function getQuizResultsBySessionId(
  sessionId: string
): Promise<QuizResult[]> {
  const database = getDatabase();
  const rows = await database.getAllAsync<{
    id: string;
    session_id: string;
    total_questions: number;
    correct_answers: number;
    completed_at: number;
  }>('SELECT * FROM quiz_results WHERE session_id = ?', [sessionId]);

  return rows.map((row) => ({
    id: row.id,
    sessionId: row.session_id,
    totalQuestions: row.total_questions,
    correctAnswers: row.correct_answers,
    completedAt: row.completed_at,
  }));
}

// Statistics

export async function getReadingStats(): Promise<{
  totalBooksRead: number;
  totalWordsRead: number;
  totalReadingTime: number;
  averageWpm: number;
}> {
  const database = getDatabase();

  const completedBooks = await database.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM progress WHERE percentage >= 100'
  );

  const sessionStats = await database.getFirstAsync<{
    total_words: number;
    total_time: number;
    avg_wpm: number;
  }>(
    `SELECT
      COALESCE(SUM(words_read), 0) as total_words,
      COALESCE(SUM(ended_at - started_at), 0) as total_time,
      COALESCE(AVG(avg_wpm), 0) as avg_wpm
     FROM sessions WHERE ended_at IS NOT NULL`
  );

  return {
    totalBooksRead: completedBooks?.count || 0,
    totalWordsRead: sessionStats?.total_words || 0,
    totalReadingTime: sessionStats?.total_time || 0,
    averageWpm: Math.round(sessionStats?.avg_wpm || 0),
  };
}
