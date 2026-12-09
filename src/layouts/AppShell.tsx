import type { ReactNode } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { ScreenId } from '../config/routes';
import { BottomNavigation } from '../components/navigation/BottomNavigation';
import { SidebarNavigation } from '../components/navigation/SidebarNavigation';
import { useAppTheme } from '../theme';

export function AppShell({
  currentScreen,
  hideNav = false,
  header,
  children,
}: {
  currentScreen: ScreenId;
  hideNav?: boolean;
  header?: ReactNode;
  children: ReactNode;
}) {
  const { width } = useWindowDimensions();
  const { colors, layout } = useAppTheme();
  const showSidebar = !hideNav && width >= layout.sidebarBreakpoint;
  const maxContentWidth = showSidebar
    ? layout.maxDesktopContentWidth
    : width > 600
      ? layout.maxMobileWidth
      : undefined;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }} edges={['top', 'left', 'right']}>
      <View style={{ flex: 1, flexDirection: 'row' }}>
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
            {header}
            {children}
          </View>
          {!hideNav && !showSidebar ? <BottomNavigation /> : null}
        </View>
      </View>
    </SafeAreaView>
  );
}
