import { useCallback } from 'react';
import { BackHandler, Platform } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { tryAcquireBackLock } from '../utils/actionGuard';

/**
 * Attaches an Android hardware back listener only while the screen is focused.
 * Shares the global back lock to prevent duplicate rapid triggers and cleans up
 * automatically on blur/unmount.
 */
export function useHardwareBack(handler: () => boolean, enabled = true) {
  useFocusEffect(
    useCallback(() => {
      if (!enabled || Platform.OS !== 'android') {
        return undefined;
      }

      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        if (!tryAcquireBackLock(350)) return true;
        return handler();
      });

      return () => {
        sub.remove();
      };
    }, [enabled, handler]),
  );
}
