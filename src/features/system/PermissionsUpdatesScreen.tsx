import { Linking, ScrollView, Text } from 'react-native';
import { Card, PrimaryButton } from '../../components/ui/AppPrimitives';
import { useBootstrapStore } from '../../stores/bootstrapStore';
import { useAppTheme } from '../../theme';

export function PermissionsUpdatesScreen() {
  const { colors, spacing } = useAppTheme();
  const versionStatus = useBootstrapStore((state) => state.versionStatus);
  const maintenance = useBootstrapStore((state) => state.maintenance);

  const storeUrl = 'storeUrl' in versionStatus ? versionStatus.storeUrl : null;

  const items = [
    {
      label: 'Notifications & App Permissions',
      actionLabel: 'Open Settings',
      onPress: () => Linking.openSettings().catch(() => undefined),
    },
    {
      label: `App Version: ${versionStatus.installedVersion} (${versionStatus.kind.replace('_', ' ')})`,
      actionLabel: storeUrl ? 'Update' : 'OK',
      onPress: () => {
        if (storeUrl) {
          Linking.openURL(storeUrl).catch(() => undefined);
        }
      },
    },
    {
      label: maintenance?.enabled ? 'Server Maintenance Active' : 'Server Status: Operational',
      actionLabel: 'OK',
      onPress: () => undefined,
    },
  ] as const;

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
      {items.map((item) => (
        <Card
          key={item.label}
          style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}
        >
          <Text style={{ color: colors.text, fontSize: 11, fontWeight: '800', flex: 1 }}>{item.label}</Text>
          <PrimaryButton
            label={item.actionLabel}
            onPress={item.onPress}
            style={{ width: 110 }}
          />
        </Card>
      ))}
    </ScrollView>
  );
}
