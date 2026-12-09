import { ScrollView, Text, View } from 'react-native';
import { Card } from '../../components/ui/AppPrimitives';
import { demoContentService } from '../../services/demoContentService';
import { useAppTheme } from '../../theme';

export function AlertsScreen() {
  const { colors, spacing } = useAppTheme();
  const alerts = demoContentService.getAlerts();

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
      {alerts.map((alert) => (
        <Card
          key={alert.title}
          style={{ borderLeftWidth: 4, borderLeftColor: alert.urgent ? colors.saffron : colors.primary }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: colors.primary, fontSize: 10, fontWeight: '900' }}>OFFICIAL PSC ALERT</Text>
            <Text style={{ color: colors.emerald, fontSize: 9, fontWeight: '800' }}>✓ Eligible</Text>
          </View>
          <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800', marginTop: 7 }}>{alert.title}</Text>
          <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 4 }}>{alert.detail}</Text>
        </Card>
      ))}
    </ScrollView>
  );
}
