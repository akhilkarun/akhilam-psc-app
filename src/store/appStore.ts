import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type AppLanguage = 'ml' | 'en';

export type AppState = {
  language: AppLanguage;
  dark: boolean;
  onboardingComplete: boolean;
  guest: boolean;
  hydrated: boolean;
  bookmarks: string[];
  downloads: string[];
  setLanguage: (language: AppLanguage) => void;
  toggleTheme: () => void;
  completeOnboarding: () => void;
  setGuest: (guest: boolean) => void;
  setHydrated: (hydrated: boolean) => void;
  toggleBookmark: (id: string) => void;
  toggleDownload: (id: string) => void;
  logoutDemo: () => void;
  resetDemo: () => void;
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      language: 'ml',
      dark: false,
      onboardingComplete: false,
      guest: false,
      hydrated: false,
      bookmarks: [],
      downloads: [],
      setLanguage: (language) => set({ language }),
      toggleTheme: () => set((state) => ({ dark: !state.dark })),
      completeOnboarding: () => set({ onboardingComplete: true }),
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
          dark: false,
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
        dark: state.dark,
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
