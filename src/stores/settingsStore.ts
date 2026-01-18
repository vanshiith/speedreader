import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserSettings } from '../types';

interface SettingsState extends UserSettings {
  // Actions
  setDefaultWpm: (wpm: number) => void;
  setFontSize: (size: number) => void;
  setPauseOnPunctuation: (enabled: boolean) => void;
  setPunctuationDelay: (delay: number) => void;
  setShowProgress: (show: boolean) => void;
  setEnableQuizzes: (enabled: boolean) => void;
  resetToDefaults: () => void;
}

const DEFAULT_SETTINGS: UserSettings = {
  defaultWpm: 250, // Average reading speed
  fontSize: 48, // Large font for single word display
  pauseOnPunctuation: true,
  punctuationDelay: 1.5, // 1.5x pause on punctuation
  showProgress: true,
  enableQuizzes: true,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,

      setDefaultWpm: (wpm) =>
        set({ defaultWpm: Math.max(50, Math.min(800, wpm)) }),

      setFontSize: (size) =>
        set({ fontSize: Math.max(24, Math.min(96, size)) }),

      setPauseOnPunctuation: (enabled) =>
        set({ pauseOnPunctuation: enabled }),

      setPunctuationDelay: (delay) =>
        set({ punctuationDelay: Math.max(1, Math.min(3, delay)) }),

      setShowProgress: (show) =>
        set({ showProgress: show }),

      setEnableQuizzes: (enabled) =>
        set({ enableQuizzes: enabled }),

      resetToDefaults: () =>
        set(DEFAULT_SETTINGS),
    }),
    {
      name: 'speedreader-settings',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
