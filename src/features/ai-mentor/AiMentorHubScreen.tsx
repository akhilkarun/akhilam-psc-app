import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ActionCard, Card } from '../../components/ui/AppPrimitives';
import { screenHref } from '../../config/routes';
import { useAppTheme } from '../../theme';

export function AiMentorHubScreen() {
  const router = useRouter();
  const { colors, spacing } = useAppTheme();

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
      <Card style={{ backgroundColor: colors.primary, borderWidth: 0 }}>
        <Text style={{ color: colors.onPrimary, fontSize: 13, fontWeight: '900' }}>
          ✨ AKHILAM AI PSC Mentor
        </Text>
        <Text style={{ color: colors.onPrimaryMuted, fontSize: 10, marginTop: 5 }}>
          Grounded in SCERT/NCERT notes & PYQs
        </Text>
      </Card>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <ActionCard
          title="Ask Doubt"
          subtitle="Malayalam / English"
          onPress={() => router.push(screenHref('I2'))}
        />
        <ActionCard
          title="AI Notes & MCQs"
          subtitle="Explanation and practice"
          tone="saffron"
          onPress={() => router.push(screenHref('I5'))}
        />
        <ActionCard
          title="Generate Study Plan"
          subtitle="Based on exam goal"
          tone="emerald"
          onPress={() => router.push(screenHref('H1'))}
        />
        <ActionCard
          title="AI States Preview"
          subtitle="Loading and fallback"
          onPress={() => router.push(screenHref('I5'))}
        />
      </View>
    </ScrollView>
  );
}
