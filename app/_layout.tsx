import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { RecommendedUpdateBanner } from '../src/components/system/RecommendedUpdateBanner';
import { ForceUpdateScreen } from '../src/features/system/ForceUpdateScreen';
import { MaintenanceScreen } from '../src/features/system/MaintenanceScreen';
import { useAppStore } from '../src/store/appStore';
import { useAuthStore } from '../src/stores/authStore';
import { useBootstrapStore } from '../src/stores/bootstrapStore';

export default function RootLayout() {
  const dark = useAppStore((state) => state.dark);
  const maintenance = useBootstrapStore((state) => state.maintenance);
  const versionStatus = useBootstrapStore((state) => state.versionStatus);
  const initializeBootstrap = useBootstrapStore((state) => state.initializeBootstrap);
  const hydrateSession = useAuthStore((state) => state.hydrateSession);

  useEffect(() => {
    hydrateSession().catch(() => undefined);
    initializeBootstrap().catch(() => undefined);
  }, [hydrateSession, initializeBootstrap]);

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
      <StatusBar style={dark ? 'light' : 'dark'} />
      <RecommendedUpdateBanner />
      <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }} />
    </>
  );
}
