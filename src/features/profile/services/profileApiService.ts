import { apiRequest } from '../../../services/apiClient';
import { generateUuidV4 } from '../../../services/secureSessionStorage';
import { useAuthStore } from '../../../stores/authStore';
import type { ApiSuccessEnvelope } from '../../../types';

export type UserProfileData = {
  id: string;
  name: string;
  email: string | null;
  mobile: string | null;
  district?: string | null;
  qualification?: string | null;
  is_guest?: boolean;
  preferences?: {
    language?: 'ml' | 'en';
    theme?: 'light' | 'dark' | 'system';
  };
  goals?: {
    daily_minutes?: number;
  };
};

export const profileApiService = {
  async fetchProfile(): Promise<UserProfileData> {
    const res = await apiRequest<ApiSuccessEnvelope<UserProfileData>>('/api/v1/user/profile', {
      query: { include: 'preferences,goals,target_exams' },
    });
    return res.data;
  },

  async updatePreferences(prefs: { language?: 'ml' | 'en'; theme?: 'light' | 'dark' | 'system' }): Promise<void> {
    await apiRequest<ApiSuccessEnvelope<unknown>>('/api/v1/user/profile', {
      method: 'PATCH',
      body: { preferences: prefs },
    });
  },

  async updateProfileInfo(patch: { name?: string; district?: string }): Promise<UserProfileData> {
    const res = await apiRequest<ApiSuccessEnvelope<UserProfileData>>('/api/v1/user/profile', {
      method: 'PATCH',
      body: patch,
    });
    if (res.data?.name) {
      useAuthStore.getState().updateUser({ name: res.data.name });
    }
    return res.data;
  },

  async requestDataExport(): Promise<string> {
    const res = await apiRequest<ApiSuccessEnvelope<unknown>>('/api/v1/user/data-export', {
      method: 'POST',
      idempotencyKey: generateUuidV4(),
    });
    return res.message;
  },

  async requestAccountDeletion(reason?: string): Promise<string> {
    const res = await apiRequest<ApiSuccessEnvelope<unknown>>('/api/v1/user/account-deletion', {
      method: 'POST',
      idempotencyKey: generateUuidV4(),
      body: reason ? { reason } : {},
    });
    return res.message;
  },
};
