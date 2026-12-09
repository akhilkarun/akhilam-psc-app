import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type AppState = {
  language: 'ml' | 'en';
  dark: boolean;
  onboardingComplete: boolean;
  guest: boolean;
  bookmarks: string[];
  downloads: string[];
  setLanguage: (language: 'ml' | 'en') => void;
  toggleTheme: () => void;
  completeOnboarding: () => void;
  setGuest: (guest: boolean) => void;
  toggleBookmark: (id: string) => void;
  toggleDownload: (id: string) => void;
  resetDemo: () => void;
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      language: 'ml',
      dark: false,
      onboardingComplete: false,
      guest: false,
      bookmarks: [],
      downloads: [],
      setLanguage: (language) => set({ language }),
      toggleTheme: () => set((state) => ({ dark: !state.dark })),
      completeOnboarding: () => set({ onboardingComplete: true }),
      setGuest: (guest) => set({ guest }),
      toggleBookmark: (id) => set((state) => ({
        bookmarks: state.bookmarks.includes(id)
          ? state.bookmarks.filter((item) => item !== id)
          : [...state.bookmarks, id],
      })),
      toggleDownload: (id) => set((state) => ({
        downloads: state.downloads.includes(id)
          ? state.downloads.filter((item) => item !== id)
          : [...state.downloads, id],
      })),
      resetDemo: () => set({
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
    },
  ),
);
