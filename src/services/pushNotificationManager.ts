import { Platform } from 'react-native';
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import type { Href } from 'expo-router';
import { appConfig } from '../config/app.config';
import { notificationApiService } from '../features/notifications/services/notificationApiService';
import { useAuthStore } from '../stores/authStore';
import { useNotificationStore } from '../stores/notificationStore';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export async function configureAndroidNotificationChannels(): Promise<void> {
  if (Platform.OS !== 'android') return;

  await Promise.all([
    Notifications.setNotificationChannelAsync('default', {
      name: 'General Notifications',
      importance: Notifications.AndroidImportance.DEFAULT,
    }),
    Notifications.setNotificationChannelAsync('psc-alerts', {
      name: 'PSC Alerts & Exam Updates',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#1E3A8A',
    }),
    Notifications.setNotificationChannelAsync('community-chat', {
      name: 'Study Community Messages',
      importance: Notifications.AndroidImportance.HIGH,
    }),
    Notifications.setNotificationChannelAsync('study-reminders', {
      name: 'Daily Quiz & Study Reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
    }),
  ]);
}

export async function registerExpoPushTokenWithBackend(): Promise<string | null> {
  const { isAuthenticated, isGuest, deviceUuid } = useAuthStore.getState();
  if (!isAuthenticated || isGuest) {
    return null;
  }

  await configureAndroidNotificationChannels();

  if (!Device.isDevice) {
    return null;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    return null;
  }

  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ??
    Constants.easConfig?.projectId ??
    undefined;

  const tokenResult = await Notifications.getExpoPushTokenAsync(
    projectId ? { projectId } : undefined,
  );
  const token = tokenResult.data;

  if (!token) {
    return null;
  }

  useNotificationStore.getState().setExpoPushToken(token);

  await notificationApiService.registerPushToken({
    push_token: token,
    device_uuid: deviceUuid ?? undefined,
    device_name: Device.modelName ?? Device.deviceName ?? `${Platform.OS} device`,
    platform: Platform.OS === 'ios' ? 'ios' : 'android',
    app_version: appConfig.installedVersion,
    os_version: Device.osVersion ?? String(Platform.Version),
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  });

  return token;
}

export function resolveNotificationHref(deepLink?: string | null, data?: Record<string, unknown>): Href {
  const raw = (deepLink ?? (typeof data?.deep_link === 'string' ? data.deep_link : '')).trim();
  if (!raw) {
    return '/notifications' as Href;
  }

  const normalized = raw
    .replace(/^akhilampsc:\/\//i, '/')
    .replace(/^akhilam:\/\//i, '/')
    .replace(/^\/+/, '/');

  if (normalized === '/community' || normalized.startsWith('/community/') || normalized.startsWith('/psc-alerts/') || normalized.startsWith('/exams/') || normalized.startsWith('/daily-quiz') || normalized.startsWith('/notifications')) {
    return normalized as Href;
  }

  return '/notifications' as Href;
}
