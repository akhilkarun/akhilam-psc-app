import { useCallback, useRef, useState } from 'react';
import { View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { AnimatedSplashScreen } from '../../components/AnimatedSplashScreen';
import { ErrorState } from '../../components/feedback/StateViews';
import { useAuthStore } from '../../stores/authStore';
import { useBootstrapStore } from '../../stores/bootstrapStore';
import { useAppTheme } from '../../theme';
import { resolvePostAuthRoute } from './services/onboardingRouter';

export function SplashScreen() {
  const router = useRouter();
  const { colors, spacing } = useAppTheme();
  const status = useBootstrapStore((state) => state.status);
  const data = useBootstrapStore((state) => state.data);
  const errorMessage = useBootstrapStore((state) => state.errorMessage);
  const refreshBootstrap = useBootstrapStore((state) => state.refreshBootstrap);

  const [animationFinished, setAnimationFinished] = useState(false);
  const navigatedRef = useRef(false);

  const navigateAfterInit = useCallback(async () => {
    if (navigatedRef.current) return;
    navigatedRef.current = true;
    await useAuthStore.getState().hydrateSession().catch(() => undefined);
    if (useAuthStore.getState().isAuthenticated) {
      const target = await resolvePostAuthRoute();
      router.replace(target);
      return;
    }
    router.replace('/login' as Href);
  }, [router]);

  const handleFinish = useCallback(() => {
    setAnimationFinished(true);
    const currentStatus = useBootstrapStore.getState().status;
    const currentData = useBootstrapStore.getState().data;
    const currentMaintenance = useBootstrapStore.getState().maintenance;
    const currentVersion = useBootstrapStore.getState().versionStatus;

    if (currentMaintenance?.enabled || currentVersion.kind === 'mandatory_update') {
      return;
    }

    // If no cached config and bootstrap failed, stay on retry UI instead of navigating
    if (currentStatus === 'error' && !currentData) {
      return;
    }

    navigateAfterInit().catch(() => undefined);
  }, [navigateAfterInit]);

  if (animationFinished && status === 'error' && !data) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          padding: spacing.xl,
          backgroundColor: colors.canvas,
        }}
      >
        <ErrorState
          title="Connection Required"
          message={errorMessage ?? 'Unable to load initial app configuration. Please check your internet and retry.'}
          onRetry={() => {
            refreshBootstrap()
              .then(() => {
                const nextData = useBootstrapStore.getState().data;
                if (nextData) {
                  navigateAfterInit().catch(() => undefined);
                }
              })
              .catch(() => undefined);
          }}
        />
      </View>
    );
  }

  return <AnimatedSplashScreen onFinish={handleFinish} />;
}
