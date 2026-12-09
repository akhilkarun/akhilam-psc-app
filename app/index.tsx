import { SplashScreen } from '../src/features/onboarding/SplashScreen';
import { AppShell } from '../src/layouts/AppShell';

export default function Index() {
  return (
    <AppShell currentScreen="A1" hideNav>
      <SplashScreen />
    </AppShell>
  );
}
