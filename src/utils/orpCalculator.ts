import { WordDisplay } from '../types';

/**
 * Calculate the Optimal Recognition Point (ORP) index for a word.
 * The ORP is the letter that the eye should focus on for fastest word recognition.
 * Research shows this is typically slightly left of center (around the first third of the word).
 *
 * Based on the Optimal Viewing Position (OVP) research:
 * - Short words (1-3 letters): focus on first letter
 * - Medium words (4-5 letters): focus on second letter
 * - Longer words: progressively further in, but still in first third
 */
export function calculateORPIndex(word: string): number {
  // Remove any punctuation from consideration for ORP calculation
  const cleanWord = word.replace(/[^\w]/g, '');
  const length = cleanWord.length;

  if (length <= 1) return 0;
  if (length <= 3) return 0;  // Focus on first letter for very short words
  if (length <= 5) return 1;  // Second letter for 4-5 letter words
  if (length <= 9) return 2;  // Third letter for 6-9 letter words
  if (length <= 13) return 3; // Fourth letter for 10-13 letter words
  return Math.floor(length / 4); // For very long words, use ~25% position
}

/**
 * Process a word into its display components with ORP highlighting.
 * Returns the word split into before-ORP, ORP letter, and after-ORP parts.
 */
export function processWordForDisplay(word: string): WordDisplay {
  if (!word || word.length === 0) {
    return {
      word: '',
      orpIndex: 0,
      beforeORP: '',
      orpLetter: '',
      afterORP: '',
    };
  }

  const orpIndex = calculateORPIndex(word);

  // Handle edge cases where ORP index might exceed word length
  const safeIndex = Math.min(orpIndex, word.length - 1);

  return {
    word,
    orpIndex: safeIndex,
    beforeORP: word.substring(0, safeIndex),
    orpLetter: word[safeIndex] || '',
    afterORP: word.substring(safeIndex + 1),
  };
}

/**
 * Check if a word ends with sentence-ending punctuation.
 * Used to determine if we should pause longer after this word.
 */
export function hasSentenceEndPunctuation(word: string): boolean {
  return /[.!?]$/.test(word);
}

/**
 * Check if a word ends with a comma or other pause-worthy punctuation.
 */
export function hasCommaPunctuation(word: string): boolean {
  return /[,;:]$/.test(word);
}

/**
 * Calculate the display duration for a word based on WPM and punctuation.
 * @param wpm - Words per minute
 * @param word - The word being displayed
 * @param punctuationMultiplier - How much longer to pause on punctuation (default 1.5)
 */
export function calculateWordDuration(
  wpm: number,
  word: string,
  punctuationMultiplier: number = 1.5
): number {
  // Base duration in milliseconds
  const baseDuration = (60 / wpm) * 1000;

  if (hasSentenceEndPunctuation(word)) {
    // Longer pause for sentence endings
    return baseDuration * (punctuationMultiplier * 1.5);
  }

  if (hasCommaPunctuation(word)) {
    // Medium pause for commas
    return baseDuration * punctuationMultiplier;
  }

  return baseDuration;
}
