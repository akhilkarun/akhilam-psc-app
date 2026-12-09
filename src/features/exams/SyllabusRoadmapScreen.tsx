import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Card } from '../../components/ui/AppPrimitives';
import { screenHref } from '../../config/routes';
import { useAppTheme } from '../../theme';

const SYLLABUS_ITEMS = [
  { title: 'Kerala History & Renaissance', progress: '78%', screen: 'F5' as const },
  { title: 'Constitution', progress: '61%', screen: 'F5' as const },
  { title: 'General Science', progress: '54%', screen: 'F5' as const },
];

export function SyllabusRoadmapScreen() {
  const router = useRouter();
  const { colors, radius, spacing } = useAppTheme();

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
      <Card style={{ backgroundColor: colors.primary, borderWidth: 0 }}>
        <Text style={{ color: colors.onPrimary, fontSize: 13, fontWeight: '900' }}>
          Secretariat Assistant / Degree Prelims
        </Text>
        <Text style={{ color: colors.onPrimaryMuted, fontSize: 10, marginTop: 5 }}>
          100 Marks • 75 Mins • 64% ready
        </Text>
        <View
          style={{
            height: 8,
            borderRadius: radius.full,
            backgroundColor: 'rgba(255,255,255,0.25)',
            marginTop: 10,
          }}
        >
          <View
            style={{ width: '64%', height: '100%', borderRadius: radius.full, backgroundColor: '#34D399' }}
          />
        </View>
      </Card>

      {SYLLABUS_ITEMS.map((subject) => (
        <Pressable
          key={subject.title}
          accessibilityRole="button"
          onPress={() => router.push(screenHref(subject.screen))}
        >
          <Card style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: colors.text, fontSize: 12, fontWeight: '800' }}>{subject.title}</Text>
            <Text style={{ color: colors.emerald, fontSize: 11, fontWeight: '900' }}>{subject.progress}</Text>
          </Card>
        </Pressable>
      ))}

      <Card>
        <Text style={{ color: colors.saffron, fontSize: 12, fontWeight: '900' }}>
          90-Day Preparation Roadmap
        </Text>
        <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 6 }}>
          SCERT Basics ✓ → 10-Year PYQs Active → 20 Full Mocks
        </Text>
      </Card>
    </ScrollView>
  );
}
