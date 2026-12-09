import { Pressable, ScrollView, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { Card } from '../../components/ui/AppPrimitives';
import { screenHref } from '../../config/routes';
import { useAppTheme } from '../../theme';

const REVISION_ITEMS = [
  { title: 'Topic Summary: Sree Narayana Guru', subtitle: 'Review and practice now', hard: false },
  { title: 'Revision: Vaikom Satyagraha', subtitle: 'Review and practice now', hard: false },
  { title: 'Difficult Qs: Constitutional Articles', subtitle: '68 difficult questions', hard: true },
] as const;

export function RevisionDifficultScreen() {
  const router = useRouter();
  const { colors, spacing } = useAppTheme();

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
      {REVISION_ITEMS.map((entry) => (
        <Pressable key={entry.title} accessibilityRole="button" onPress={() => router.push(screenHref('F5'))}>
          <Card>
            <Text
              style={{
                color: entry.hard ? colors.crimson : colors.text,
                fontSize: 12,
                fontWeight: '800',
              }}
            >
              {entry.title}
            </Text>
            <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 4 }}>{entry.subtitle}</Text>
          </Card>
        </Pressable>
      ))}
    </ScrollView>
  );
}
