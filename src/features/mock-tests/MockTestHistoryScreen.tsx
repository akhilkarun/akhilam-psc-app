import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Card } from '../../components/ui/AppPrimitives';
import { screenHref } from '../../config/routes';
import { useAppTheme } from '../../theme';

const ATTEMPTS = [
  { title: 'Degree Prelims Mock #05', score: '71.34', date: 'Today' },
  { title: 'LDC Full Mock #12', score: '68.00', date: 'Yesterday' },
  { title: 'Constitution Mini Mock', score: '82.50', date: '4 days ago' },
] as const;

export function MockTestHistoryScreen() {
  const router = useRouter();
  const { colors, spacing } = useAppTheme();

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
      {ATTEMPTS.map((attempt) => (
        <Pressable
          key={attempt.title}
          accessibilityRole="button"
          onPress={() => router.push(screenHref('G14'))}
        >
          <Card style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View>
              <Text style={{ color: colors.text, fontSize: 12, fontWeight: '800' }}>{attempt.title}</Text>
              <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 3 }}>{attempt.date}</Text>
            </View>
            <Text style={{ color: colors.primary, fontSize: 16, fontWeight: '900' }}>{attempt.score}</Text>
          </Card>
        </Pressable>
      ))}
    </ScrollView>
  );
}
