import { apiRequest } from '../../../services/apiClient';
import { generateUuidV4 } from '../../../services/secureSessionStorage';
import { useAuthStore } from '../../../stores/authStore';
import type { ApiSuccessEnvelope } from '../../../types';

export type UserProfileData = {
  id: string;
  name: string;
  email: string | null;
  mobile: string | null;
  avatar_url?: string | null;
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

export type SubscriptionHistoryData = {
  plan_tier: string;
  is_pro: boolean;
  expires_at: string | null;
  management_guide: string;
  receipts: Array<{ id: string; title: string; amount: string; date: string; reference: string }>;
};

export const profileApiService = {
  async fetchProfile(): Promise<UserProfileData> {
    const res = await apiRequest<ApiSuccessEnvelope<UserProfileData>>('/api/v1/user/profile', {
      query: { include: 'preferences,goals,target_exams' },
    });
    return res.data;
  },

  async updatePreferences(prefs: {
    language?: 'ml' | 'en';
    theme?: 'light' | 'dark' | 'system';
    content_language?: 'ml' | 'en' | 'both';
    show_on_leaderboard?: boolean;
  }): Promise<void> {
    await apiRequest<ApiSuccessEnvelope<unknown>>('/api/v1/user/profile', {
      method: 'PATCH',
      body: { preferences: prefs },
    });
  },

  async updateProfileInfo(patch: {
    name?: string;
    district?: string;
    qualification?: '10th' | 'plus2' | 'degree' | 'pg' | 'other';
    eligibility?: { date_of_birth?: string | null };
  }): Promise<UserProfileData> {
    const res = await apiRequest<ApiSuccessEnvelope<UserProfileData>>('/api/v1/user/profile', {
      method: 'PATCH',
      body: patch,
    });
    if (res.data?.name) {
      useAuthStore.getState().updateUser({ name: res.data.name });
    }
    return res.data;
  },

  async updateLearningGoals(params: { daily_minutes: number; weekly_mock_target?: number }): Promise<void> {
    await apiRequest<ApiSuccessEnvelope<unknown>>('/api/v1/me/learning-goals', {
      method: 'PUT',
      body: params,
    });
  },

  async fetchSubscriptionHistory(): Promise<SubscriptionHistoryData> {
    const res = await apiRequest<ApiSuccessEnvelope<SubscriptionHistoryData>>('/api/v1/user/subscriptions/history');
    return res.data;
  },

  async requestDataExport(): Promise<string> {
    const res = await apiRequest<ApiSuccessEnvelope<unknown>>('/api/v1/user/data-export', {
      method: 'POST',
      idempotencyKey: generateUuidV4(),
    });
    return res.message;
  },

  async requestAccountDeletion(
    params:
      | string
      | {
          reason: string;
          comment?: string;
          password?: string;
          otp_ref?: string;
          otp?: string;
        },
  ): Promise<string> {
    const body =
      typeof params === 'string'
        ? { reason: params }
        : {
            reason: params.reason,
            ...(params.comment ? { comment: params.comment } : {}),
            ...(params.password ? { password: params.password } : {}),
            ...(params.otp_ref && params.otp ? { otp_ref: params.otp_ref, otp: params.otp } : {}),
          };
    const res = await apiRequest<ApiSuccessEnvelope<unknown>>('/api/v1/user/account-deletion', {
      method: 'POST',
      idempotencyKey: generateUuidV4(),
      body,
    });
    return res.message;
  },

  async changePassword(params: {
    current_password: string;
    password: string;
    password_confirmation: string;
  }): Promise<string> {
    const res = await apiRequest<ApiSuccessEnvelope<null>>('/api/v1/user/password', {
      method: 'PUT',
      body: params,
    });
    return res.message;
  },

  async uploadAvatar(formData: FormData): Promise<{ avatar_url?: string }> {
    const res = await apiRequest<ApiSuccessEnvelope<{ avatar_url?: string }>>('/api/v1/user/profile/avatar', {
      method: 'POST',
      body: formData,
    });
    return res.data;
  },

  async fetchDevices(): Promise<Array<{ id: string; platform?: string; device_name?: string; last_active_at?: string | null }>> {
    const res = await apiRequest<
      ApiSuccessEnvelope<Array<{ id: string; platform?: string; device_name?: string; last_active_at?: string | null }>>
    >('/api/v1/user/devices');
    return Array.isArray(res.data) ? res.data : [];
  },

  async updateCurrentDevice(payload: {
    device_uuid: string;
    platform: 'android' | 'ios' | 'web';
    app_version: string;
    device_name?: string;
    os_version?: string;
  }): Promise<void> {
    await apiRequest<ApiSuccessEnvelope<unknown>>('/api/v1/user/devices/current', {
      method: 'PUT',
      body: payload,
    });
  },
};
