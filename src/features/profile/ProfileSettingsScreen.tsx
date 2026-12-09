import { Pressable, ScrollView, Text, View } from 'react-native';
import { Card } from '../../components/ui/AppPrimitives';
import { useAppStore } from '../../store/appStore';
import { useAppTheme } from '../../theme';

export function ProfileSettingsScreen() {
  const { colors, spacing } = useAppTheme();
  const language = useAppStore((state) => state.language);
  const setLanguage = useAppStore((state) => state.setLanguage);
  const dark = useAppStore((state) => state.dark);
  const toggleTheme = useAppStore((state) => state.toggleTheme);
  const resetDemo = useAppStore((state) => state.resetDemo);

  const rows: readonly { label: string; value: string; onPress?: () => void; danger?: boolean }[] = [
    {
      label: 'Language Preference',
      value: language === 'ml' ? 'മലയാളം' : 'English',
      onPress: () => setLanguage(language === 'ml' ? 'en' : 'ml'),
    },
    {
      label: 'Theme',
      value: dark ? 'Dark' : 'Light',
      onPress: toggleTheme,
    },
    { label: 'Notifications', value: 'Enabled' },
    { label: 'Subscription', value: 'Free Demo • 18 queries left' },
    { label: 'Reset Demo', value: 'Restore initial app state', onPress: resetDemo, danger: true },
  ];

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View
          style={{
            width: 58,
            height: 58,
            borderRadius: 29,
            backgroundColor: colors.primary,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ color: colors.onPrimary, fontSize: 18, fontWeight: '900' }}>AK</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: colors.text, fontSize: 14, fontWeight: '900' }}>Akhil Krishnan</Text>
          <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 3 }}>
            Degree Prelims • Kozhikode
          </Text>
        </View>
        <Text style={{ color: colors.saffron, fontSize: 10, fontWeight: '800' }}>Edit →</Text>
      </Card>

      {rows.map((row) => (
        <Pressable key={row.label} accessibilityRole="button" onPress={row.onPress}>
          <Card style={{ flexDirection: 'row', justifyContent: 'space-between', padding: spacing.md }}>
            <Text style={{ color: colors.text, fontSize: 12, fontWeight: '700' }}>{row.label}</Text>
            <Text style={{ color: row.danger ? colors.crimson : colors.secondary, fontSize: 10 }}>
              {row.value}
            </Text>
          </Card>
        </Pressable>
      ))}
    </ScrollView>
  );
}
