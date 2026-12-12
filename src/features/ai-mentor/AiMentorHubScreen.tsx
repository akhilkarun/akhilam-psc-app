import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { EmptyState } from '../../components/feedback/StateViews';
import { ActionCard, Card } from '../../components/ui/AppPrimitives';
import { screenHref } from '../../config/routes';
import { useFeatureConfigStore } from '../../stores/featureConfigStore';
import { useAppTheme } from '../../theme';

export function AiMentorHubScreen() {
  const router = useRouter();
  const { colors, spacing } = useAppTheme();
  const flags = useFeatureConfigStore((state) => state.flags);
  const initialized = useFeatureConfigStore((state) => state.initialized);
  const aiEnabled = initialized && flags.ai === true;

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10, flexGrow: 1 }}>
      <Card style={{ backgroundColor: colors.primary, borderWidth: 0 }}>
        <Text style={{ color: colors.onPrimary, fontSize: 13, fontWeight: '900' }}>
          AKHILAM AI PSC Mentor
        </Text>
        <Text style={{ color: colors.onPrimaryMuted, fontSize: 10, marginTop: 5 }}>
          Grounded in SCERT/NCERT notes & PYQs
        </Text>
      </Card>

      {!aiEnabled ? (
        <EmptyState
          title="AI Mentor Coming Soon"
          description="AI Mentor endpoints are not enabled on the server yet. Practice from the Question Bank or Mock Tests in the meantime."
          actionLabel="Open Question Bank"
          onAction={() => router.push(screenHref('F1'))}
        />
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <ActionCard
            title="Ask Doubt"
            subtitle="Malayalam / English"
            onPress={() => router.push(screenHref('I2'))}
          />
          <ActionCard
            title="AI Explanations"
            subtitle="Requires AI API"
            tone="saffron"
            onPress={() => router.push(screenHref('I5'))}
          />
          <ActionCard
            title="Study Plan"
            subtitle="View daily goal"
            tone="emerald"
            onPress={() => router.push(screenHref('H1'))}
          />
        </View>
      )}
    </ScrollView>
  );
}
