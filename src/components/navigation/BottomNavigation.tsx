import { usePathname, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BOTTOM_NAV_TABS, type BottomTabConfig } from '../../config/navigation';
import { isValidScreenId } from '../../config/routes';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import { runGuardedNavigation } from '../../utils/actionGuard';
import { DashboardIcon } from '../dashboard/DashboardIcons';

const TAB_PATH_PREFIXES: Record<BottomTabConfig['id'], readonly string[]> = {
  home: ['/psc-alerts'],
  learn: ['/learn', '/exams', '/subjects', '/topics', '/classes'],
  practice: ['/practice', '/daily-quiz', '/topic-quiz', '/bookmarks'],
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
 * Floating Frosted Liquid Glass bottom navigation dock.
 * Adapts glass tint, luminous top specular highlight, and active pill
 * automatically across Malabar Teal, Academic Navy, and Kerala Forest.
 */
export function BottomNavigation() {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { colors, interaction, shadows } = useAppTheme();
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
            backgroundColor: colors.navFill,
            borderColor: colors.glassBorder,
            borderTopColor: colors.glassHighlight,
          },
        ]}
      >
        {BOTTOM_NAV_TABS.map((tab) => {
          const active = isTabActive(tab, pathname);
          const label = t(tab.labelKey);
          const iconColor = active ? colors.navActiveText : colors.navInactiveText;

          return (
            <Pressable
              key={tab.id}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={label}
              onPress={() => {
                if (pathname !== tab.route) {
                  runGuardedNavigation(() => router.push(tab.route), tab.route);
                }
              }}
              style={({ pressed }) => [
                styles.tab,
                {
                  opacity: pressed ? 0.78 : 1,
                  transform: [{ scale: pressed ? interaction.pressScale : 1 }],
                },
              ]}
            >
              <View
                style={[
                  styles.iconWrap,
                  {
                    backgroundColor: active ? colors.navActiveBg : 'transparent',
                    borderColor: active ? colors.glassBorder : 'transparent',
                    borderWidth: active ? 1 : 0,
                  },
                ]}
              >
                <DashboardIcon
                  name={tab.icon}
                  color={iconColor}
                  size={20}
                  strokeWidth={active ? 2.25 : 1.75}
                />
              </View>
              <Text
                numberOfLines={1}
                style={[
                  styles.label,
                  {
                    color: iconColor,
                    fontWeight: active ? '700' : '500',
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
    borderRadius: 28,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: 6,
    paddingBottom: 6,
    paddingHorizontal: 6,
    minHeight: 60,
  },
  tab: {
    flex: 1,
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  iconWrap: {
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 999,
  },
  label: {
    fontSize: 10.5,
  },
});
