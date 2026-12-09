import { Linking, ScrollView, Text } from 'react-native';
import { Card, PrimaryButton } from '../../components/ui/AppPrimitives';
import { useAppStore } from '../../store/appStore';
import { useAppTheme } from '../../theme';

const ITEMS = [
  'Notifications permission',
  'Storage permission for offline PDFs',
  'App update available',
  'Maintenance scheduled',
  'Confirm reset demo data',
] as const;

export function PermissionsUpdatesScreen() {
  const { colors, spacing } = useAppTheme();
  const resetDemo = useAppStore((state) => state.resetDemo);

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
      {ITEMS.map((label, index) => (
        <Card
          key={label}
          style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}
        >
          <Text style={{ color: colors.text, fontSize: 11, fontWeight: '800', flex: 1 }}>{label}</Text>
          <PrimaryButton
            label={index === 4 ? 'Reset' : 'Continue'}
            variant={index === 4 ? 'danger' : 'primary'}
            onPress={() => {
              if (index === 4) {
                resetDemo();
              } else if (index <= 1) {
                Linking.openSettings().catch(() => undefined);
              }
            }}
            style={{ width: 100 }}
          />
        </Card>
      ))}
    </ScrollView>
  );
}
