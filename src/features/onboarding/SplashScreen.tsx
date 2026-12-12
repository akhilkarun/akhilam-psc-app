import { useCallback, useRef, useState } from 'react';
import { View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { AnimatedSplashScreen } from '../../components/AnimatedSplashScreen';
import { ErrorState } from '../../components/feedback/StateViews';
import { useBootstrapStore } from '../../stores/bootstrapStore';
import { useAppTheme } from '../../theme';

export function SplashScreen() {
  const router = useRouter();
  const { colors, spacing } = useAppTheme();
  const status = useBootstrapStore((state) => state.status);
  const data = useBootstrapStore((state) => state.data);
  const errorMessage = useBootstrapStore((state) => state.errorMessage);
  const refreshBootstrap = useBootstrapStore((state) => state.refreshBootstrap);

  const [animationFinished, setAnimationFinished] = useState(false);
  const navigatedRef = useRef(false);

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

    if (navigatedRef.current) return;
    navigatedRef.current = true;
    router.replace('/login' as Href);
  }, [router]);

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
                if (nextData && !navigatedRef.current) {
                  navigatedRef.current = true;
                  router.replace('/login' as Href);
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
