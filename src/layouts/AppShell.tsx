import { type ReactNode, useEffect } from 'react';
import { Text, View, useWindowDimensions } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { ScreenId } from '../config/routes';
import { AppBackButton } from '../components/navigation/AppBackButton';
import { BottomNavigation } from '../components/navigation/BottomNavigation';
import { SidebarNavigation } from '../components/navigation/SidebarNavigation';
import { MiniAudioPlayer } from '../features/media/components/MiniAudioPlayer';
import { useAuthStore } from '../stores/authStore';
import { useAppTheme } from '../theme';

export function AppShell({
  currentScreen = 'D1',
  hideNav = false,
  hideMiniPlayer = false,
  disableTopSafeArea = false,
  header,
  title,
  showBack = false,
  children,
}: {
  currentScreen?: ScreenId;
  hideNav?: boolean;
  hideMiniPlayer?: boolean;
  disableTopSafeArea?: boolean;
  header?: ReactNode;
  title?: string;
  showBack?: boolean;
  children: ReactNode;
}) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { colors, layout, statusBarStyle } = useAppTheme();
  const hydrated = useAuthStore((state) => state.hydrated);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  useEffect(() => {
    if (!hideNav && hydrated && !isAuthenticated) {
      router.replace('/login' as Href);
    }
  }, [hideNav, hydrated, isAuthenticated, router]);

  const showSidebar = !hideNav && width >= layout.sidebarBreakpoint;
  const maxContentWidth = showSidebar
    ? layout.maxDesktopContentWidth
    : width > 600
      ? layout.maxMobileWidth
      : undefined;

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: disableTopSafeArea ? colors.canvas : colors.surface }}
      edges={disableTopSafeArea ? ['left', 'right'] : ['top', 'left', 'right']}
    >
      <StatusBar style={disableTopSafeArea ? 'light' : statusBarStyle} />
      <View style={{ flex: 1, flexDirection: 'row', backgroundColor: colors.canvas }}>
        {showSidebar ? <SidebarNavigation currentScreen={currentScreen} /> : null}
        <View style={{ flex: 1 }}>
          <View
            style={{
              flex: 1,
              width: '100%',
              maxWidth: maxContentWidth,
              alignSelf: 'center',
            }}
          >
            {header ?? (title ? (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 10,
                  paddingHorizontal: 14,
                  paddingVertical: 10,
                  borderBottomWidth: 1,
                  borderBottomColor: colors.border,
                  backgroundColor: colors.surface,
                }}
              >
                {showBack ? <AppBackButton /> : null}
                <Text numberOfLines={1} style={{ flex: 1, fontSize: 16, fontWeight: '800', color: colors.text }}>
                  {title}
                </Text>
              </View>
            ) : null)}
            {children}
          </View>
          {!hideNav && !hideMiniPlayer ? <MiniAudioPlayer /> : null}
          {!hideNav && !showSidebar ? <BottomNavigation /> : null}
        </View>
      </View>
    </SafeAreaView>
  );
}
