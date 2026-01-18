import * as Crypto from 'expo-crypto';

/**
 * Generate a UUID v4 using expo-crypto
 * This is compatible with React Native's Hermes engine
 */
export function generateUUID(): string {
  return Crypto.randomUUID();
}
