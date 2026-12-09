import { useRouter, useSegments } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { BOTTOM_NAV_TABS } from '../../config/navigation';
import { isValidScreenId, screenHref } from '../../config/routes';
import { useAppTheme } from '../../theme';

export function BottomNavigation() {
  const router = useRouter();
  const segments = useSegments();
  const { colors, spacing } = useAppTheme();
  const rawCurrent = segments.at(-1);
  const current = isValidScreenId(rawCurrent) ? rawCurrent : 'C1';

  return (
    <View
      accessibilityRole="tablist"
      style={{
        height: 68,
        borderTopWidth: 1,
        borderTopColor: colors.border,
        backgroundColor: colors.surface,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-around',
        paddingHorizontal: spacing.xs,
      }}
    >
      {BOTTOM_NAV_TABS.map((tab) => {
        const active = tab.activeScreens.includes(current);
        return (
          <Pressable
            key={tab.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={tab.label}
            onPress={() => router.push(screenHref(tab.screen))}
            style={{ width: 68, height: 58, alignItems: 'center', justifyContent: 'center', gap: 2 }}
          >
            <Text style={{ color: active ? colors.primary : colors.secondary, fontSize: 20, lineHeight: 22 }}>
              {tab.icon}
            </Text>
            <Text
              numberOfLines={1}
              style={{
                color: active ? colors.primary : colors.secondary,
                fontSize: 9,
                fontWeight: active ? '800' : '600',
              }}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
