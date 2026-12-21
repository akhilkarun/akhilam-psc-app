import { apiRequest } from '../../../services/apiClient';
import type { ApiSuccessEnvelope } from '../../../types';

export type NotificationItem = {
  id: string;
  type: string;
  category: string;
  title: string;
  body: string;
  deep_link: string | null;
  data: Record<string, unknown>;
  read: boolean;
  read_at: string | null;
  created_at: string;
};

export type NotificationPreferenceItem = {
  category: string;
  label: string;
  description: string;
  push_enabled: boolean;
  in_app_enabled: boolean;
  quiet_hours_start: string | null;
  quiet_hours_end: string | null;
};

export type RegisterPushTokenPayload = {
  push_token: string;
  device_uuid?: string;
  device_name?: string;
  platform?: 'android' | 'ios';
  app_version?: string;
  os_version?: string;
  locale?: string;
  timezone?: string;
};

export const notificationApiService = {
  async registerPushToken(payload: RegisterPushTokenPayload): Promise<void> {
    await apiRequest('/api/v1/user/devices/push-token', {
      method: 'POST',
      body: payload,
      validate: (raw) => raw as ApiSuccessEnvelope<unknown>,
    });
  },

  async unregisterPushToken(pushToken?: string): Promise<void> {
    await apiRequest('/api/v1/user/devices/push-token', {
      method: 'DELETE',
      body: pushToken ? { push_token: pushToken } : {},
      validate: (raw) => raw as ApiSuccessEnvelope<unknown>,
    });
  },

  async fetchNotifications(params?: {
    page?: number;
    per_page?: number;
    filter?: 'all' | 'unread' | 'read';
    category?: string;
  }): Promise<{
    unreadCount: number;
    items: NotificationItem[];
    currentPage: number;
    lastPage: number;
  }> {
    return apiRequest('/api/v1/notifications', {
      query: {
        page: params?.page ?? 1,
        per_page: params?.per_page ?? 20,
        filter: params?.filter ?? 'all',
        category: params?.category || undefined,
      },
      validate: (raw) => {
        const env = raw as ApiSuccessEnvelope<{
          unread_count?: number;
          notifications?: NotificationItem[];
        }>;
        const pagination = (env.meta as { pagination?: { current_page?: number; last_page?: number } } | undefined)
          ?.pagination;
        return {
          unreadCount: env.data?.unread_count ?? 0,
          items: Array.isArray(env.data?.notifications) ? env.data.notifications : [],
          currentPage: pagination?.current_page ?? 1,
          lastPage: pagination?.last_page ?? 1,
        };
      },
    });
  },

  async fetchUnreadCount(): Promise<number> {
    return apiRequest('/api/v1/notifications/unread-count', {
      validate: (raw) => {
        const env = raw as ApiSuccessEnvelope<{ unread_count?: number }>;
        return env.data?.unread_count ?? 0;
      },
    });
  },

  async markRead(notificationId: string): Promise<{ unreadCount: number }> {
    return apiRequest(`/api/v1/notifications/${encodeURIComponent(notificationId)}/read`, {
      method: 'POST',
      validate: (raw) => {
        const env = raw as ApiSuccessEnvelope<{ unread_count?: number }>;
        return { unreadCount: env.data?.unread_count ?? 0 };
      },
    });
  },

  async markAllRead(): Promise<{ unreadCount: number }> {
    return apiRequest('/api/v1/notifications/read-all', {
      method: 'POST',
      validate: (raw) => {
        const env = raw as ApiSuccessEnvelope<{ unread_count?: number }>;
        return { unreadCount: env.data?.unread_count ?? 0 };
      },
    });
  },

  async fetchPreferences(): Promise<NotificationPreferenceItem[]> {
    return apiRequest('/api/v1/notifications/preferences', {
      validate: (raw) => {
        const env = raw as ApiSuccessEnvelope<{ preferences?: NotificationPreferenceItem[] }>;
        return Array.isArray(env.data?.preferences) ? env.data.preferences : [];
      },
    });
  },

  async updatePreferences(
    preferences: Array<{
      category: string;
      push_enabled: boolean;
      in_app_enabled: boolean;
      quiet_hours_start?: string | null;
      quiet_hours_end?: string | null;
    }>,
  ): Promise<NotificationPreferenceItem[]> {
    return apiRequest('/api/v1/notifications/preferences', {
      method: 'PUT',
      body: { preferences },
      validate: (raw) => {
        const env = raw as ApiSuccessEnvelope<{ preferences?: NotificationPreferenceItem[] }>;
        return Array.isArray(env.data?.preferences) ? env.data.preferences : [];
      },
    });
  },
};
