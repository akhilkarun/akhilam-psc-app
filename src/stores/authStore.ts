import { create } from 'zustand';
import {
  clearSessionTokens,
  getOrCreateDeviceUuid,
  loadSessionTokens,
  saveSessionTokens,
} from '../services/secureSessionStorage';
import { useOnboardingStore } from '../store/onboardingStore';

export type MobileUserSummary = {
  id: string;
  name: string;
  email: string | null;
  mobile: string | null;
  is_guest: boolean;
  preferred_locale?: string | null;
  onboarding_completed?: boolean;
  avatar_url?: string | null;
  is_pro?: boolean;
};

type AuthState = {
  user: MobileUserSummary | null;
  accessToken: string | null;
  refreshToken: string | null;
  deviceUuid: string | null;
  expiresAt: number | null;
  isAuthenticated: boolean;
  isGuest: boolean;
  hydrated: boolean;
  hydrateSession: () => Promise<void>;
  ensureDeviceUuid: () => Promise<string>;
  setSession: (payload: {
    accessToken: string;
    refreshToken: string;
    expiresInSeconds: number;
    user: MobileUserSummary;
  }) => Promise<void>;
  updateTokens: (payload: {
    accessToken: string;
    refreshToken: string;
    expiresInSeconds: number;
  }) => Promise<void>;
  updateUser: (patch: Partial<MobileUserSummary>) => void;
  clearSession: () => Promise<void>;
};

export const useAuthStore = create<AuthState>()((set, get) => ({
  user: null,
  accessToken: null,
  refreshToken: null,
  deviceUuid: null,
  expiresAt: null,
  isAuthenticated: false,
  isGuest: false,
  hydrated: false,

  ensureDeviceUuid: async () => {
    const existing = get().deviceUuid;
    if (existing) return existing;
    const uuid = await getOrCreateDeviceUuid();
    set({ deviceUuid: uuid });
    return uuid;
  },

  hydrateSession: async () => {
    const [tokens, deviceUuid] = await Promise.all([
      loadSessionTokens(),
      getOrCreateDeviceUuid(),
    ]);
    set({
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      deviceUuid,
      isAuthenticated: Boolean(tokens.accessToken),
      hydrated: true,
    });
  },

  setSession: async ({ accessToken, refreshToken, expiresInSeconds, user }) => {
    await saveSessionTokens(accessToken, refreshToken);
    set({
      user,
      accessToken,
      refreshToken,
      expiresAt: Date.now() + expiresInSeconds * 1000,
      isAuthenticated: true,
      isGuest: Boolean(user.is_guest),
      hydrated: true,
    });
  },

  updateTokens: async ({ accessToken, refreshToken, expiresInSeconds }) => {
    await saveSessionTokens(accessToken, refreshToken);
    set({
      accessToken,
      refreshToken,
      expiresAt: Date.now() + expiresInSeconds * 1000,
      isAuthenticated: true,
    });
  },

  updateUser: (patch) => {
    const current = get().user;
    if (!current) return;
    set({
      user: { ...current, ...patch },
      isGuest: patch.is_guest ?? current.is_guest,
    });
  },

  clearSession: async () => {
    await clearSessionTokens();
    useOnboardingStore.getState().resetOnboarding();
    set({
      user: null,
      accessToken: null,
      refreshToken: null,
      expiresAt: null,
      isAuthenticated: false,
      isGuest: false,
    });
  },
}));
