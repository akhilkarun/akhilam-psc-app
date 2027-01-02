import { useMemo } from 'react';
import { type Href, useRouter } from 'expo-router';
import { runGuardedBack, runGuardedNavigation } from '../utils/actionGuard';

/**
 * Guarded wrapper around Expo Router's `useRouter()` hook.
 * Prevents duplicate route pushes, rapid back-button pops, and accidental
 * double-navigation across the entire React Native app.
 */
export function useGuardedRouter() {
  const router = useRouter();

  return useMemo(
    () => ({
      ...router,
      push: (href: Href, options?: Parameters<typeof router.push>[1]) => {
        runGuardedNavigation(() => router.push(href, options), href);
      },
      replace: (href: Href, options?: Parameters<typeof router.replace>[1]) => {
        runGuardedNavigation(() => router.replace(href, options), href);
      },
      navigate: (href: Href, options?: Parameters<typeof router.navigate>[1]) => {
        runGuardedNavigation(() => router.navigate(href, options), href);
      },
      back: () => {
        runGuardedBack(() => {
          if (router.canGoBack()) {
            router.back();
          }
        });
      },
    }),
    [router],
  );
}
