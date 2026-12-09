import { ScrollView, Text, View } from 'react-native';
import { Card, SectionTitle } from '../../components/ui/AppPrimitives';
import { useAppTheme } from '../../theme';

export function PerformanceAnalyticsScreen() {
  const { colors, radius, spacing } = useAppTheme();

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
      <Card style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View>
          <SectionTitle>Overall Readiness</SectionTitle>
          <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 4 }}>
            2,450 PYQs • 14 mocks • +8.4% this week
          </Text>
        </View>
        <View
          style={{
            width: 64,
            height: 64,
            borderRadius: 32,
            borderWidth: 5,
            borderColor: colors.emerald,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ color: colors.emerald, fontWeight: '900', fontSize: 16 }}>68%</Text>
        </View>
      </Card>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Card style={{ flex: 1 }}>
          <Text style={{ color: colors.cobalt, fontSize: 11, fontWeight: '900' }}>Mock Trend</Text>
          <Text style={{ color: colors.text, fontSize: 11, marginTop: 6 }}>54 → 62 → 68 → 71.3</Text>
        </Card>
        <Card style={{ flex: 1 }}>
          <Text style={{ color: colors.saffron, fontSize: 11, fontWeight: '900' }}>Study Time</Text>
          <Text style={{ color: colors.text, fontSize: 11, marginTop: 6 }}>42h 18m this month</Text>
        </Card>
      </View>

      <Card>
        <SectionTitle>Recent Achievements</SectionTitle>
        {['14-Day Streak', '1,000 PYQ Milestone', 'Top 5% Constitution'].map((badge) => (
          <View
            key={badge}
            style={{
              marginTop: 8,
              backgroundColor: colors.amberBg,
              borderRadius: radius.md,
              padding: 10,
            }}
          >
            <Text style={{ color: colors.amber, fontSize: 11, fontWeight: '800' }}>🏅 {badge}</Text>
          </View>
        ))}
      </Card>
    </ScrollView>
  );
}
