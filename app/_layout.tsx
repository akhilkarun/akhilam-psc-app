import { useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { RecommendedUpdateBanner } from '../src/components/system/RecommendedUpdateBanner';
import type { NotificationItem } from '../src/features/notifications/services/notificationApiService';
import { notificationApiService } from '../src/features/notifications/services/notificationApiService';
import { ForceUpdateScreen } from '../src/features/system/ForceUpdateScreen';
import { MaintenanceScreen } from '../src/features/system/MaintenanceScreen';
import {
  registerExpoPushTokenWithBackend,
  resolveNotificationHref,
} from '../src/services/pushNotificationManager';
import { activityTracker } from '../src/services/activityTrackerService';
import { reverbClient } from '../src/services/reverbClient';
import { useAppTheme } from '../src/theme';
import { useActivityStore } from '../src/stores/activityStore';
import { useAudioPlayerStore } from '../src/stores/audioPlayerStore';
import { useAuthStore } from '../src/stores/authStore';
import { useBootstrapStore } from '../src/stores/bootstrapStore';
import { useNotificationStore } from '../src/stores/notificationStore';

export default function RootLayout() {
  const router = useRouter();
  const { statusBarStyle } = useAppTheme();
  const maintenance = useBootstrapStore((state) => state.maintenance);
  const versionStatus = useBootstrapStore((state) => state.versionStatus);
  const initializeBootstrap = useBootstrapStore((state) => state.initializeBootstrap);
  const hydrateSession = useAuthStore((state) => state.hydrateSession);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isGuest = useAuthStore((state) => state.isGuest);
  const userId = useAuthStore((state) => state.user?.id ?? null);
  const lastHandledResponseId = useRef<string | null>(null);

  useEffect(() => {
    hydrateSession().catch(() => undefined);
    initializeBootstrap().catch(() => undefined);
  }, [hydrateSession, initializeBootstrap]);

  useEffect(() => {
    if (!isAuthenticated || isGuest || !userId) {
      activityTracker.stop().catch(() => undefined);
      useActivityStore.getState().reset();
      reverbClient.disconnect();
      useNotificationStore.getState().reset();
      useAudioPlayerStore.getState().stop();
      return undefined;
    }

    activityTracker.start().catch(() => undefined);

    registerExpoPushTokenWithBackend().catch(() => undefined);
    notificationApiService
      .fetchUnreadCount()
      .then((count) => useNotificationStore.getState().setUnreadCount(count))
      .catch(() => undefined);

    reverbClient.connect();
    const unsubscribeReverb = reverbClient.subscribe(`private-user.${userId}.notifications`, (event, data) => {
      if (event === 'notification.created' && data.notification && typeof data.notification === 'object') {
        const incoming = data.notification as NotificationItem;
        const count = typeof data.unread_count === 'number' ? data.unread_count : undefined;
        useNotificationStore.getState().pushIncoming(incoming, count);
      }
    });

    const receivedSub = Notifications.addNotificationReceivedListener(() => {
      notificationApiService
        .fetchUnreadCount()
        .then((count) => useNotificationStore.getState().setUnreadCount(count))
        .catch(() => undefined);
    });

    const handleResponse = (response: Notifications.NotificationResponse | null) => {
      if (!response) return;
      const identifier = response.notification.request.identifier;
      if (lastHandledResponseId.current === identifier) return;
      lastHandledResponseId.current = identifier;

      const rawData = (response.notification.request.content.data ?? {}) as Record<string, unknown>;
      const href = resolveNotificationHref(
        typeof rawData.deep_link === 'string' ? rawData.deep_link : null,
        rawData,
      );
      router.push(href);
    };

    Notifications.getLastNotificationResponseAsync()
      .then(handleResponse)
      .catch(() => undefined);

    const responseSub = Notifications.addNotificationResponseReceivedListener(handleResponse);

    return () => {
      activityTracker.stop().catch(() => undefined);
      unsubscribeReverb();
      receivedSub.remove();
      responseSub.remove();
    };
  }, [isAuthenticated, isGuest, userId, router]);

  if (maintenance?.enabled) {
    return <MaintenanceScreen message={maintenance.message} />;
  }

  if (versionStatus.kind === 'mandatory_update') {
    return (
      <ForceUpdateScreen
        installedVersion={versionStatus.installedVersion}
        minimumSupported={versionStatus.minimumSupported}
        latestVersion={versionStatus.latestVersion}
        storeUrl={versionStatus.storeUrl}
      />
    );
  }

  return (
    <>
      <StatusBar style={statusBarStyle} />
      <RecommendedUpdateBanner />
      <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }} />
    </>
  );
}
