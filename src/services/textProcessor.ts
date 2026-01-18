/**
 * Text processing service for extracting and tokenizing text content.
 */

/**
 * Tokenize text into an array of words.
 * Preserves punctuation attached to words for proper pause timing.
 */
export function tokenizeText(text: string): string[] {
  if (!text || text.trim().length === 0) {
    return [];
  }

  // Split on whitespace while preserving punctuation attached to words
  // This regex splits on whitespace but keeps punctuation with their words
  const words = text
    .replace(/\s+/g, ' ') // Normalize whitespace
    .trim()
    .split(' ')
    .filter((word) => word.length > 0);

  return words;
}

/**
 * Clean and normalize text for reading.
 * Removes excessive whitespace, newlines, and normalizes quotes.
 */
export function cleanText(text: string): string {
  return text
    .replace(/[\r\n]+/g, ' ') // Replace newlines with spaces
    .replace(/\s+/g, ' ') // Normalize multiple spaces
    .replace(/[""]/g, '"') // Normalize quotes
    .replace(/['']/g, "'") // Normalize apostrophes
    .replace(/—/g, ' - ') // Add spaces around em-dashes
    .replace(/–/g, ' - ') // Add spaces around en-dashes
    .trim();
}

/**
 * Count the total number of words in a text.
 */
export function countWords(text: string): number {
  return tokenizeText(text).length;
}

/**
 * Split text into chunks for quiz generation.
 * Returns chunks of approximately the specified word count.
 */
export function splitIntoChunks(text: string, wordsPerChunk: number = 500): string[] {
  const words = tokenizeText(text);
  const chunks: string[] = [];

  for (let i = 0; i < words.length; i += wordsPerChunk) {
    const chunk = words.slice(i, i + wordsPerChunk).join(' ');
    chunks.push(chunk);
  }

  return chunks;
}

/**
 * Extract a passage around a specific word index for context.
 * Useful for quiz question context.
 */
export function extractPassage(
  words: string[],
  centerIndex: number,
  contextWords: number = 25
): string {
  const start = Math.max(0, centerIndex - contextWords);
  const end = Math.min(words.length, centerIndex + contextWords);

  return words.slice(start, end).join(' ');
}

/**
 * Calculate reading progress as a percentage.
 */
export function calculateProgress(currentIndex: number, totalWords: number): number {
  if (totalWords === 0) return 0;
  return Math.min(100, Math.round((currentIndex / totalWords) * 100));
}

/**
 * Estimate reading time based on word count and WPM.
 */
export function estimateReadingTime(wordCount: number, wpm: number): string {
  const minutes = wordCount / wpm;

  if (minutes < 1) {
    return 'Less than 1 minute';
  } else if (minutes < 60) {
    return `${Math.round(minutes)} min`;
  } else {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = Math.round(minutes % 60);
    return `${hours}h ${remainingMinutes}m`;
  }
}

/**
 * Sample text for demo/testing purposes.
 */
export const SAMPLE_TEXT = `Speed reading is a collection of methods aimed at increasing rates of reading without greatly reducing comprehension. Methods include chunking and eliminating subvocalization. The many speed reading training programs available have widely varying results. The scientific community does not recommend speed reading.

The key to speed reading is understanding that the eye can take in more than one word at a time. Instead of reading word by word, speed readers learn to read groups of words, or even entire sentences at once. This technique is known as chunking.

Another important aspect of speed reading is reducing subvocalization. Subvocalization is the habit of pronouncing each word in your head as you read. While this helps with comprehension, it also slows down reading speed significantly. Speed readers train themselves to minimize or eliminate this internal voice.

Research shows that the average adult reads at about 200 to 300 words per minute. With practice, speed readers can achieve rates of 400 to 700 words per minute while still maintaining good comprehension. However, some claims of reading thousands of words per minute are not supported by scientific evidence.

The key is finding the right balance between speed and comprehension. Reading faster than your brain can process information defeats the purpose of reading. The goal of speed reading training is to optimize this balance, allowing you to read efficiently while still understanding and retaining the material.

Practice is essential for developing speed reading skills. Regular training sessions, even just 15 to 30 minutes per day, can lead to significant improvements over time. Many experts recommend starting slowly and gradually increasing your reading speed as your brain adapts to the new patterns.`;
