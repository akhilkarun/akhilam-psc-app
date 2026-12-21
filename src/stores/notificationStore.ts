import { create } from 'zustand';
import type { NotificationItem } from '../features/notifications/services/notificationApiService';

type NotificationState = {
  unreadCount: number;
  expoPushToken: string | null;
  realtimeConnected: boolean;
  latestIncoming: NotificationItem | null;
  setUnreadCount: (count: number) => void;
  setExpoPushToken: (token: string | null) => void;
  setRealtimeConnected: (connected: boolean) => void;
  pushIncoming: (item: NotificationItem, unreadCount?: number) => void;
  reset: () => void;
};

export const useNotificationStore = create<NotificationState>()((set) => ({
  unreadCount: 0,
  expoPushToken: null,
  realtimeConnected: false,
  latestIncoming: null,
  setUnreadCount: (count) => set({ unreadCount: Math.max(0, count) }),
  setExpoPushToken: (token) => set({ expoPushToken: token }),
  setRealtimeConnected: (connected) => set({ realtimeConnected: connected }),
  pushIncoming: (item, unreadCount) =>
    set((state) => ({
      latestIncoming: item,
      unreadCount: typeof unreadCount === 'number' ? Math.max(0, unreadCount) : state.unreadCount + 1,
    })),
  reset: () =>
    set({
      unreadCount: 0,
      expoPushToken: null,
      realtimeConnected: false,
      latestIncoming: null,
    }),
}));
