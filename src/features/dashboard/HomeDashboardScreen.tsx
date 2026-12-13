import { useCallback } from 'react';
import { Alert, BackHandler } from 'react-native';
import { useRouter } from 'expo-router';
import { useHardwareBack } from '../../hooks/useHardwareBack';
import { DashboardScreen } from '../../screens/DashboardScreen';

export function HomeDashboardScreen() {
  const router = useRouter();

  const handleHardwareBack = useCallback(() => {
    if (router.canGoBack()) {
      return false;
    }

    Alert.alert(
      'Exit Akhilam PSC',
      'Do you want to exit the application?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Exit', style: 'destructive', onPress: () => BackHandler.exitApp() },
      ],
    );
    return true;
  }, [router]);

  useHardwareBack(handleHardwareBack, true);

  return <DashboardScreen />;
}
