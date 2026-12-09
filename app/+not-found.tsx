import { usePathname } from 'expo-router';
import { NotFoundScreen } from '../src/features/system/NotFoundScreen';
import { AppShell } from '../src/layouts/AppShell';

export default function NotFoundRoute() {
  const pathname = usePathname();

  return (
    <AppShell currentScreen="C1" hideNav>
      <NotFoundScreen requestedRoute={pathname} />
    </AppShell>
  );
}
