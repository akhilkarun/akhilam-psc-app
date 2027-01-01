import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { ThemeMode } from '../theme/tokens';
import type { LocalizationConfig } from '../types/bootstrap.types';
import {
  type AppLanguage,
  resolveBootstrapLanguage,
} from '../utils/localization';

export type { AppLanguage, ThemeMode };
export { resolveBootstrapLanguage };

export type AppState = {
  language: AppLanguage;
  hasExplicitLanguage: boolean;
  dark: boolean;
  themeMode: ThemeMode;
  onboardingComplete: boolean;
  guest: boolean;
  hydrated: boolean;
  bookmarks: string[];
  downloads: string[];
  setLanguage: (language: AppLanguage) => void;
  applyBootstrapLocalization: (localization: LocalizationConfig) => void;
  setThemeMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  completeOnboarding: () => void;
  setOnboardingComplete: (completed: boolean) => void;
  setGuest: (guest: boolean) => void;
  setHydrated: (hydrated: boolean) => void;
  toggleBookmark: (id: string) => void;
  toggleDownload: (id: string) => void;
  logoutDemo: () => void;
  resetDemo: () => void;
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      language: 'ml',
      hasExplicitLanguage: false,
      dark: false,
      themeMode: 'light',
      onboardingComplete: false,
      guest: false,
      hydrated: false,
      bookmarks: [],
      downloads: [],
      setLanguage: (language) => set({ language, hasExplicitLanguage: true }),
      applyBootstrapLocalization: (localization) => {
        const next = resolveBootstrapLanguage(
          get().language,
          get().hasExplicitLanguage,
          localization,
        );
        set({ language: next });
      },
      setThemeMode: (themeMode) =>
        set((state) => ({
          themeMode,
          dark: themeMode === 'dark' ? true : themeMode === 'light' ? false : state.dark,
        })),
      toggleTheme: () =>
        set((state) => {
          const nextDark = !state.dark;
          return {
            dark: nextDark,
            themeMode: nextDark ? 'dark' : 'light',
          };
        }),
      completeOnboarding: () => set({ onboardingComplete: true }),
      setOnboardingComplete: (onboardingComplete) => set({ onboardingComplete }),
      setGuest: (guest) => set({ guest }),
      setHydrated: (hydrated) => set({ hydrated }),
      toggleBookmark: (id) =>
        set((state) => ({
          bookmarks: state.bookmarks.includes(id)
            ? state.bookmarks.filter((item) => item !== id)
            : [...state.bookmarks, id],
        })),
      toggleDownload: (id) =>
        set((state) => ({
          downloads: state.downloads.includes(id)
            ? state.downloads.filter((item) => item !== id)
            : [...state.downloads, id],
        })),
      logoutDemo: () =>
        set({
          guest: false,
        }),
      resetDemo: () =>
        set({
          language: 'ml',
          hasExplicitLanguage: false,
          dark: false,
          themeMode: 'light',
          onboardingComplete: false,
          guest: false,
          bookmarks: [],
          downloads: [],
        }),
    }),
    {
      name: 'akhilam-demo-state',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        language: state.language,
        hasExplicitLanguage: state.hasExplicitLanguage,
        dark: state.dark,
        themeMode: state.themeMode,
        onboardingComplete: state.onboardingComplete,
        guest: state.guest,
        bookmarks: state.bookmarks,
        downloads: state.downloads,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);
