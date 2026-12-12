import { create } from 'zustand';
import type { FeatureFlags, FeatureKey } from '../types/bootstrap.types';

export type FeatureConfigState = {
  flags: FeatureFlags;
  initialized: boolean;
  setFlags: (flags: FeatureFlags) => void;
  resetFlags: () => void;
};

export const useFeatureConfigStore = create<FeatureConfigState>()((set) => ({
  flags: {},
  initialized: false,
  setFlags: (flags) => set({ flags: { ...flags }, initialized: true }),
  resetFlags: () => set({ flags: {}, initialized: false }),
}));

export const featureConfig = {
  /**
   * Returns true only when the flag is explicitly enabled in bootstrap.
   * Missing or undefined flags default to false.
   */
  isEnabled(flag: FeatureKey | string): boolean {
    const value = useFeatureConfigStore.getState().flags[flag];
    return value === true;
  },
};
