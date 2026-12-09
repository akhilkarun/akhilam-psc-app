import { useCallback, useRef } from 'react';
import { type Href, useRouter } from 'expo-router';
import { AnimatedSplashScreen } from '../../components/AnimatedSplashScreen';

export function SplashScreen() {
  const router = useRouter();
  const navigatedRef = useRef(false);

  const handleFinish = useCallback(() => {
    if (navigatedRef.current) return;
    navigatedRef.current = true;
    router.replace('/login' as Href);
  }, [router]);

  return <AnimatedSplashScreen onFinish={handleFinish} />;
}
