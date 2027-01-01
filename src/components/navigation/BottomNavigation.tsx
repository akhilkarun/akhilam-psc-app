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

/**
 * Floating Liquid Glass 2026 bottom navigation pill.
 * Respects safe-area insets, keeps consistent sizing across all tab screens,
 * and uses translucent glass surface with crisp specular highlight.
 */
export function BottomNavigation() {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { dark, colors, interaction, radius, shadows } = useAppTheme();
  const { t } = useTranslation();

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.outer,
        {
          paddingBottom: Math.max(insets.bottom, 10),
        },
      ]}
    >
      <View
        accessibilityRole="tablist"
        style={[
          styles.pill,
          shadows.navPill,
          {
            borderRadius: radius.nav,
            backgroundColor: colors.navFill,
            borderColor: colors.glassBorderSubtle,
            borderTopColor: colors.glassHighlight,
          },
        ]}
      >
        {BOTTOM_NAV_TABS.map((tab) => {
          const active = isTabActive(tab, pathname);
          const activeColor = colors.accentText;
          const inactiveColor = colors.inkSecondary;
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
              style={({ pressed }) => [
                styles.tab,
                {
                  transform: [{ scale: pressed ? interaction.pressScale : 1 }],
                },
              ]}
            >
              <View
                style={[
                  styles.iconPill,
                  {
                    backgroundColor: active
                      ? dark
                        ? 'rgba(99,102,241,0.24)'
                        : 'rgba(79,70,229,0.12)'
                      : 'transparent',
                  },
                ]}
              >
                <DashboardIcon
                  name={tab.icon}
                  color={active ? activeColor : inactiveColor}
                  size={20}
                  strokeWidth={active ? 2.25 : 1.85}
                />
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
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    paddingHorizontal: 14,
    paddingTop: 6,
  },
  pill: {
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 7,
    paddingHorizontal: 6,
    minHeight: 62,
  },
  tab: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  iconPill: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 999,
  },
  label: {
    fontSize: 10.5,
  },
});
