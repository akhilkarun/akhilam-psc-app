import { usePathname, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BOTTOM_NAV_TABS, type BottomTabConfig } from '../../config/navigation';
import { isValidScreenId } from '../../config/routes';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import { DashboardIcon } from '../dashboard/DashboardIcons';

const TAB_PATH_PREFIXES: Record<BottomTabConfig['id'], readonly string[]> = {
  home: ['/psc-alerts'],
  learn: ['/exams', '/topics', '/classes'],
  practice: ['/pyq', '/daily-quiz', '/topic-quiz', '/bookmarks'],
  community: ['/community'],
  profile: ['/profile', '/subscription'],
};

function isTabActive(tab: BottomTabConfig, pathname: string): boolean {
  const cleanPath = pathname.split('?')[0] || '/';
  const headSegment = cleanPath.replace(/^\//, '').split('/')[0] ?? '';
  const currentScreen = isValidScreenId(headSegment) ? headSegment : undefined;

  if (currentScreen && tab.activeScreens.includes(currentScreen)) {
    return true;
  }

  if (tab.matchPath && cleanPath === tab.matchPath) {
    return true;
  }

  return TAB_PATH_PREFIXES[tab.id].some(
    (prefix) => cleanPath === prefix || cleanPath.startsWith(`${prefix}/`),
  );
}

export function BottomNavigation() {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { dark, colors } = useAppTheme();
  const { t } = useTranslation();

  return (
    <View
      accessibilityRole="tablist"
      style={[
        styles.bar,
        {
          borderTopColor: colors.border,
          backgroundColor: colors.surface,
          paddingBottom: Math.max(insets.bottom, 6),
          minHeight: 64 + Math.max(insets.bottom, 6),
        },
      ]}
    >
      {BOTTOM_NAV_TABS.map((tab) => {
        const active = isTabActive(tab, pathname);
        const activeColor = colors.primary;
        const inactiveColor = colors.slate500;
        const label = t(tab.labelKey);

        return (
          <Pressable
            key={tab.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={label}
            onPress={() => {
              if (pathname !== tab.route) {
                router.push(tab.route);
              }
            }}
            style={({ pressed }) => [styles.tab, { opacity: pressed ? 0.78 : 1 }]}
          >
            <View
              style={[
                styles.topIndicator,
                { backgroundColor: active ? activeColor : 'transparent' },
              ]}
            />
            <View
              style={[
                styles.iconPill,
                {
                  backgroundColor: active
                    ? dark
                      ? '#1E3A8A'
                      : '#DBEAFE'
                    : 'transparent',
                },
              ]}
            >
              <DashboardIcon name={tab.icon} color={active ? activeColor : inactiveColor} size={19} />
            </View>
            <Text
              numberOfLines={1}
              style={[
                styles.label,
                {
                  color: active ? activeColor : inactiveColor,
                  fontWeight: active ? '800' : '600',
                },
              ]}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    borderTopWidth: 1,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: 6,
    paddingHorizontal: 6,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 10,
  },
  tab: {
    flex: 1,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  topIndicator: {
    width: 24,
    height: 3,
    borderRadius: 999,
    marginBottom: 2,
  },
  iconPill: {
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 999,
  },
  label: {
    fontSize: 11,
  },
});
