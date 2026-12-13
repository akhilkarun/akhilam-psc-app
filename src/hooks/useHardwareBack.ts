import { useCallback, useRef } from 'react';
import { BackHandler, Platform } from 'react-native';
import { useFocusEffect } from 'expo-router';

/**
 * Attaches an Android hardware back listener only while the screen is focused.
 * Prevents duplicate rapid triggers and cleans up automatically on blur/unmount.
 */
export function useHardwareBack(handler: () => boolean, enabled = true) {
  const lockRef = useRef(false);

  useFocusEffect(
    useCallback(() => {
      if (!enabled || Platform.OS !== 'android') {
        return undefined;
      }

      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        if (lockRef.current) return true;
        lockRef.current = true;
        setTimeout(() => {
          lockRef.current = false;
        }, 300);

        return handler();
      });

      return () => {
        sub.remove();
      };
    }, [enabled, handler]),
  );
}
