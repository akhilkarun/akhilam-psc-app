import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type OnboardingState = {
  selectedDomainId: string;
  selectedDomainSlug: string;
  selectedCategoryId: string;
  selectedExamIds: string[];
  primaryExamId: string;
  selectedDistrictId: string;
  dailyGoalMinutes: number;
  setSelectedDomain: (domainId: string, domainSlug: string) => void;
  setSelectedCategoryId: (categoryId: string) => void;
  setExamSelection: (examIds: string[], primaryExamId?: string) => void;
  toggleExamId: (examId: string) => boolean;
  setPrimaryExamId: (examId: string) => void;
  setSelectedDistrictId: (districtId: string) => void;
  setDailyGoalMinutes: (minutes: number) => void;
  resetOnboarding: () => void;
};

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set, get) => ({
      selectedDomainId: '',
      selectedDomainSlug: '',
      selectedCategoryId: '',
      selectedExamIds: [],
      primaryExamId: '',
      selectedDistrictId: '',
      dailyGoalMinutes: 60,
      setSelectedDomain: (selectedDomainId, selectedDomainSlug) =>
        set((state) => ({
          selectedDomainId,
          selectedDomainSlug,
          selectedCategoryId:
            state.selectedDomainSlug === selectedDomainSlug ? state.selectedCategoryId : '',
        })),
      setSelectedCategoryId: (selectedCategoryId) => set({ selectedCategoryId }),
      setExamSelection: (selectedExamIds, primaryExamId) =>
        set({
          selectedExamIds,
          primaryExamId: primaryExamId ?? selectedExamIds[0] ?? '',
        }),
      toggleExamId: (examId) => {
        const current = get().selectedExamIds;
        if (current.includes(examId)) {
          if (current.length <= 1) return false;
          const next = current.filter((id) => id !== examId);
          const nextPrimary = get().primaryExamId === examId ? next[0] : get().primaryExamId;
          set({ selectedExamIds: next, primaryExamId: nextPrimary });
          return true;
        }
        if (current.length >= 5) {
          return false;
        }
        set({
          selectedExamIds: [...current, examId],
          primaryExamId: get().primaryExamId || examId,
        });
        return true;
      },
      setPrimaryExamId: (examId) => {
        const current = get().selectedExamIds;
        set({
          selectedExamIds: current.includes(examId) ? current : [...current, examId],
          primaryExamId: examId,
        });
      },
      setSelectedDistrictId: (selectedDistrictId) => set({ selectedDistrictId }),
      setDailyGoalMinutes: (dailyGoalMinutes) => set({ dailyGoalMinutes }),
      resetOnboarding: () =>
        set({
          selectedDomainId: '',
          selectedDomainSlug: '',
          selectedCategoryId: '',
          selectedExamIds: [],
          primaryExamId: '',
          selectedDistrictId: '',
          dailyGoalMinutes: 60,
        }),
    }),
    {
      name: 'akhilam-onboarding-state',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
