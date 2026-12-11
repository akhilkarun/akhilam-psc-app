import { usePathname, useRouter, useSegments } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BOTTOM_NAV_TABS } from '../../config/navigation';
import { isValidScreenId } from '../../config/routes';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import { DashboardIcon } from '../dashboard/DashboardIcons';

export function BottomNavigation() {
  const router = useRouter();
  const pathname = usePathname();
  const segments = useSegments();
  const insets = useSafeAreaInsets();
  const { dark, colors } = useAppTheme();
  const { t } = useTranslation();

  const rawCurrent = segments.at(-1);
  const currentScreen = isValidScreenId(rawCurrent) ? rawCurrent : undefined;

  return (
    <View
      accessibilityRole="tablist"
      style={[
        styles.bar,
        {
          borderTopColor: colors.border,
          backgroundColor: colors.surface,
          paddingBottom: Math.max(insets.bottom, 6),
          minHeight: 62 + Math.max(insets.bottom, 6),
        },
      ]}
    >
      {BOTTOM_NAV_TABS.map((tab) => {
        const active = tab.matchPath
          ? pathname === tab.matchPath
          : currentScreen
            ? tab.activeScreens.includes(currentScreen)
            : false;
        const activeColor = dark ? colors.cobalt : '#1B439B';
        const inactiveColor = dark ? colors.secondary : '#64748B';
        const label = t(tab.labelKey);

        return (
          <Pressable
            key={tab.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={label}
            onPress={() => router.push(tab.route)}
            style={({ pressed }) => [styles.tab, { opacity: pressed ? 0.75 : 1 }]}
          >
            <View
              style={[
                styles.iconPill,
                active ? { backgroundColor: dark ? colors.slate100 : '#EEF4FF' } : null,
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: 6,
    paddingHorizontal: 4,
  },
  tab: {
    flex: 1,
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  iconPill: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
  },
  label: {
    fontSize: 10,
  },
});
