import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ActionCard, Card, PrimaryButton } from '../../components/ui/AppPrimitives';
import { screenHref } from '../../config/routes';
import { useAppTheme } from '../../theme';

export function QuestionBankScreen() {
  const router = useRouter();
  const { colors, spacing } = useAppTheme();

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <ActionCard
          title="Kerala History"
          subtitle="14 topics • 2,420 questions"
          onPress={() => router.push(screenHref('F5'))}
        />
        <ActionCard
          title="Constitution"
          subtitle="11 topics • 1,890 questions"
          tone="saffron"
          onPress={() => router.push(screenHref('F5'))}
        />
        <ActionCard
          title="Maths & Reasoning"
          subtitle="16 topics • 3,100 questions"
          tone="emerald"
          onPress={() => router.push(screenHref('F5'))}
        />
        <ActionCard
          title="Difficult Questions"
          subtitle="68 hard questions"
          tone="saffron"
          onPress={() => router.push(screenHref('F16'))}
        />
      </View>

      <Card>
        <Text style={{ color: colors.cobalt, fontSize: 9, fontWeight: '900' }}>CHAPTER DETAILS</Text>
        <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800', marginTop: 6 }}>
          Kerala Renaissance & Social Reformers
        </Text>
        <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 5 }}>
          120 MCQs • 15-min note • 12-min audio
        </Text>
        <PrimaryButton
          label="Open Topic Learning"
          onPress={() => router.push(screenHref('F5'))}
          style={{ marginTop: 12 }}
        />
      </Card>
    </ScrollView>
  );
}
