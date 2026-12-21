import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type PrepLevel = 'beginner' | 'intermediate' | 'advanced' | 'repeater' | '';

export type OnboardingNotifPrefs = {
  daily: boolean;
  exam: boolean;
  content: boolean;
  app: boolean;
};

export type OnboardingState = {
  selectedDomainId: string;
  selectedDomainSlug: string;
  selectedDomainIds: string[];
  selectedDomainSlugs: string[];
  primaryDomainId: string;
  selectedCategoryId: string;
  selectedExamIds: string[];
  primaryExamId: string;
  selectedDistrictId: string;
  dailyGoalMinutes: number;
  prepLevel: PrepLevel;
  strongSubjects: string[];
  weakSubjects: string[];
  notifPrefs: OnboardingNotifPrefs;
  goalsStepIndex: number;
  completedSteps: string[];
  setSelectedDomain: (domainId: string, domainSlug: string) => void;
  setDomains: (domains: ReadonlyArray<{ id: string; slug: string }>, primaryDomainId?: string) => void;
  toggleDomain: (domainId: string, domainSlug: string) => void;
  setSelectedCategoryId: (categoryId: string) => void;
  setExamSelection: (examIds: string[], primaryExamId?: string) => void;
  toggleExamId: (examId: string) => boolean;
  setPrimaryExamId: (examId: string) => void;
  setSelectedDistrictId: (districtId: string) => void;
  setDailyGoalMinutes: (minutes: number) => void;
  setPrepLevel: (level: PrepLevel) => void;
  toggleSubjectFocus: (subject: string) => void;
  toggleNotifPref: (key: keyof OnboardingNotifPrefs) => void;
  setGoalsStepIndex: (index: number) => void;
  setCompletedSteps: (steps: string[]) => void;
  markStepCompleted: (step: string) => void;
  resetOnboarding: () => void;
};

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set, get) => ({
      selectedDomainId: '',
      selectedDomainSlug: '',
      selectedDomainIds: [],
      selectedDomainSlugs: [],
      primaryDomainId: '',
      selectedCategoryId: '',
      selectedExamIds: [],
      primaryExamId: '',
      selectedDistrictId: '',
      dailyGoalMinutes: 60,
      prepLevel: '',
      strongSubjects: [],
      weakSubjects: [],
      notifPrefs: { daily: true, exam: true, content: false, app: true },
      goalsStepIndex: 0,
      completedSteps: [],
      setSelectedDomain: (selectedDomainId, selectedDomainSlug) =>
        set((state) => ({
          selectedDomainId,
          selectedDomainSlug,
          selectedDomainIds: selectedDomainId ? [selectedDomainId] : [],
          selectedDomainSlugs: selectedDomainSlug ? [selectedDomainSlug] : [],
          primaryDomainId: selectedDomainId,
          selectedCategoryId:
            state.selectedDomainSlug === selectedDomainSlug ? state.selectedCategoryId : '',
        })),
      setDomains: (domains, primaryDomainId) =>
        set((state) => {
          const ids = Array.from(new Set(domains.map((d) => d.id).filter(Boolean)));
          const slugs = Array.from(new Set(domains.map((d) => d.slug).filter(Boolean)));
          const resolvedPrimary =
            primaryDomainId && ids.includes(primaryDomainId) ? primaryDomainId : (ids[0] ?? '');
          const resolvedPrimarySlug =
            domains.find((d) => d.id === resolvedPrimary)?.slug ?? slugs[0] ?? '';

          return {
            selectedDomainIds: ids,
            selectedDomainSlugs: slugs,
            primaryDomainId: resolvedPrimary,
            selectedDomainId: resolvedPrimary,
            selectedDomainSlug: resolvedPrimarySlug,
            selectedCategoryId:
              slugs.includes(state.selectedDomainSlug) ? state.selectedCategoryId : '',
          };
        }),
      toggleDomain: (domainId, domainSlug) =>
        set((state) => {
          const exists = state.selectedDomainIds.includes(domainId);
          let nextIds: string[];
          let nextSlugs: string[];
          if (exists) {
            nextIds = state.selectedDomainIds.filter((id) => id !== domainId);
            nextSlugs = state.selectedDomainSlugs.filter((s) => s !== domainSlug);
          } else {
            nextIds = [...state.selectedDomainIds, domainId];
            nextSlugs = Array.from(new Set([...state.selectedDomainSlugs, domainSlug]));
          }

          const nextPrimaryId = nextIds.includes(state.primaryDomainId)
            ? state.primaryDomainId
            : (nextIds[0] ?? '');
          const nextPrimarySlug =
            nextPrimaryId === domainId && !exists
              ? domainSlug
              : (nextSlugs[0] ?? '');

          return {
            selectedDomainIds: nextIds,
            selectedDomainSlugs: nextSlugs,
            primaryDomainId: nextPrimaryId,
            selectedDomainId: nextPrimaryId,
            selectedDomainSlug: nextPrimarySlug,
            selectedCategoryId:
              nextSlugs.includes(state.selectedDomainSlug) ? state.selectedCategoryId : '',
          };
        }),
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
      setPrepLevel: (prepLevel) => set({ prepLevel }),
      toggleSubjectFocus: (subject) =>
        set((state) => {
          if (state.strongSubjects.includes(subject)) {
            return {
              strongSubjects: state.strongSubjects.filter((s) => s !== subject),
              weakSubjects: [...state.weakSubjects, subject],
            };
          }
          if (state.weakSubjects.includes(subject)) {
            return {
              weakSubjects: state.weakSubjects.filter((s) => s !== subject),
            };
          }
          return {
            strongSubjects: [...state.strongSubjects, subject],
          };
        }),
      toggleNotifPref: (key) =>
        set((state) => ({
          notifPrefs: { ...state.notifPrefs, [key]: !state.notifPrefs[key] },
        })),
      setGoalsStepIndex: (goalsStepIndex) => set({ goalsStepIndex }),
      setCompletedSteps: (completedSteps) => set({ completedSteps: Array.from(new Set(completedSteps)) }),
      markStepCompleted: (step) =>
        set((state) => ({
          completedSteps: state.completedSteps.includes(step)
            ? state.completedSteps
            : [...state.completedSteps, step],
        })),
      resetOnboarding: () =>
        set({
          selectedDomainId: '',
          selectedDomainSlug: '',
          selectedDomainIds: [],
          selectedDomainSlugs: [],
          primaryDomainId: '',
          selectedCategoryId: '',
          selectedExamIds: [],
          primaryExamId: '',
          selectedDistrictId: '',
          dailyGoalMinutes: 60,
          prepLevel: '',
          strongSubjects: [],
          weakSubjects: [],
          notifPrefs: { daily: true, exam: true, content: false, app: true },
          goalsStepIndex: 0,
          completedSteps: [],
        }),
    }),
    {
      name: 'akhilam-onboarding-state',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
