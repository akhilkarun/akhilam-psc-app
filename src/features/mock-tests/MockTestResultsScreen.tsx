import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Card, PrimaryButton, SectionTitle } from '../../components/ui/AppPrimitives';
import { screenHref } from '../../config/routes';
import { useAppTheme } from '../../theme';

export function MockTestResultsScreen() {
  const router = useRouter();
  const { colors, spacing } = useAppTheme();

  const subjects = [
    { subject: 'Kerala History', score: '90%', color: colors.emerald },
    { subject: 'Constitution', score: '74%', color: colors.primary },
    { subject: 'Arithmetic', score: '45%', color: colors.saffron },
  ] as const;

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
      <Card style={{ backgroundColor: colors.primary, borderWidth: 0, alignItems: 'center' }}>
        <Text style={{ color: colors.onPrimaryMuted, fontSize: 9, fontWeight: '900' }}>NET SCORE</Text>
        <Text style={{ color: colors.onPrimary, fontSize: 28, fontWeight: '900', marginTop: 4 }}>
          71.34 / 100
        </Text>
        <Text style={{ color: '#FCD34D', fontSize: 11, fontWeight: '800', marginTop: 6 }}>
          Rank #312 / 14,890 • 97.9 percentile
        </Text>
      </Card>

      <Card>
        <SectionTitle>Subject Performance</SectionTitle>
        {subjects.map((item) => (
          <View
            key={item.subject}
            style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 9 }}
          >
            <Text style={{ color: colors.text, fontSize: 11 }}>{item.subject}</Text>
            <Text style={{ color: item.color, fontSize: 11, fontWeight: '900' }}>{item.score}</Text>
          </View>
        ))}
      </Card>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        <PrimaryButton
          label="Review Answers"
          onPress={() => router.push(screenHref('F5'))}
          style={{ flex: 1 }}
        />
        <PrimaryButton
          label="Retake"
          variant="secondary"
          onPress={() => router.push(screenHref('G6'))}
          style={{ flex: 1 }}
        />
      </View>
    </ScrollView>
  );
}
