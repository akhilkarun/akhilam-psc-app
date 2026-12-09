import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Card, PrimaryButton, SectionTitle } from '../../components/ui/AppPrimitives';
import { screenHref } from '../../config/routes';
import { useAppTheme } from '../../theme';

export function MockTestHubScreen() {
  const router = useRouter();
  const { colors, spacing } = useAppTheme();

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
      <Card style={{ borderLeftWidth: 4, borderLeftColor: colors.primary }}>
        <Text style={{ color: colors.saffron, fontSize: 9, fontWeight: '900' }}>LIVE ALL-KERALA MOCK</Text>
        <Text style={{ color: colors.text, fontSize: 13, fontWeight: '900', marginTop: 6 }}>
          Degree Prelims Full-Length Mock #05
        </Text>
        <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 5 }}>
          100 Qs • 75 Mins • +1.00 / -0.33
        </Text>
      </Card>

      <Card>
        <SectionTitle>Official OMR Instructions</SectionTitle>
        {[
          'Correct answer: +1.00 mark',
          'Wrong answer: -0.33 mark',
          'Marked-for-review may still be evaluated',
        ].map((rule) => (
          <Text key={rule} style={{ color: colors.secondary, fontSize: 11, marginTop: 8 }}>
            • {rule}
          </Text>
        ))}
      </Card>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        <PrimaryButton
          label="Mock History"
          variant="secondary"
          onPress={() => router.push(screenHref('G23'))}
          style={{ flex: 1 }}
        />
        <PrimaryButton
          label="Start Full Exam"
          onPress={() => router.push(screenHref('G6'))}
          style={{ flex: 1 }}
        />
      </View>
    </ScrollView>
  );
}
