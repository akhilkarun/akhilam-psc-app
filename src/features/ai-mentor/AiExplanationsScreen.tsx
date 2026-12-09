import { ScrollView, Text } from 'react-native';
import { Card } from '../../components/ui/AppPrimitives';
import { useAppTheme } from '../../theme';

export function AiExplanationsScreen() {
  const { colors, spacing } = useAppTheme();

  const items = [
    {
      title: 'AI Answer & Distractor Breakdown',
      subtitle: 'Why the correct option is right and others are wrong.',
      color: colors.primary,
    },
    {
      title: 'Generated Practice MCQ',
      subtitle: 'A follow-up question to test immediate recall.',
      color: colors.saffron,
    },
    {
      title: 'Revision Flash Notes',
      subtitle: '5 bullet-point summary extracted from Part III.',
      color: colors.emerald,
    },
    {
      title: 'Offline Fallback',
      subtitle: 'Searching verified PSC notes... fallback to SME explanation.',
      color: colors.crimson,
    },
  ] as const;

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
      {items.map((item) => (
        <Card key={item.title}>
          <Text style={{ color: item.color, fontSize: 12, fontWeight: '900' }}>{item.title}</Text>
          <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 5, lineHeight: 16 }}>
            {item.subtitle}
          </Text>
        </Card>
      ))}
    </ScrollView>
  );
}
