import { useRouter, useSegments } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { colors, spacing } from '../theme';

const tabs = [
  { label: 'Home', route: '/C1', icon: '⌂' },
  { label: 'Practice', route: '/E1', icon: '▤' },
  { label: 'Alerts', route: '/C6', icon: '●' },
  { label: 'AI Mentor', route: '/I1', icon: '✦' },
  { label: 'Progress', route: '/K1', icon: '▥' },
];

export function BottomNavigation() {
  const router = useRouter();
  const segments = useSegments();
  const current = segments.at(-1) ?? '';
  return (
    <View style={{
      height: 68,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      backgroundColor: colors.surface,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-around',
      paddingHorizontal: spacing.xs,
    }}>
      {tabs.map((tab) => {
        const IconText = tab.icon;
        const active = tab.route === '/C6'
          ? current === 'C6'
          : tab.route === '/C1'
            ? current === 'C1'
            : tab.route === '/E1'
              ? ['D1', 'D7', 'E1', 'E5', 'E7', 'E10', 'F1', 'F5', 'F16', 'G1', 'G14', 'G23'].includes(current)
              : tab.route === '/I1'
                ? ['I1', 'I2', 'I5'].includes(current)
                : ['H1', 'H5', 'J1', 'J7', 'K1', 'L1', 'L10'].includes(current);
        return (
          <Pressable
            key={tab.route}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => router.push(tab.route as never)}
            style={{ width: 68, height: 58, alignItems: 'center', justifyContent: 'center', gap: 2 }}
          >
            <Text style={{ color: active ? colors.primary : colors.secondary, fontSize: 20, lineHeight: 22 }}>{IconText}</Text>
            <Text numberOfLines={1} style={{ color: active ? colors.primary : colors.secondary, fontSize: 9, fontWeight: active ? '800' : '600' }}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
