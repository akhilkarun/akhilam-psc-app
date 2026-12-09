import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  ActionCard,
  AppLogo,
  Card,
  LanguageToggle,
  SectionTitle,
  StatCard,
} from '../../components/ui/AppPrimitives';
import { screenHref } from '../../config/routes';
import { useAppTheme } from '../../theme';

export function HomeDashboardScreen() {
  const router = useRouter();
  const { colors, radius, spacing } = useAppTheme();

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <AppLogo size={34} />
          <Text style={{ color: colors.primary, fontWeight: '900', fontSize: 14 }}>
            AKHILAM <Text style={{ color: colors.saffron }}>PSC</Text>
          </Text>
        </View>
        <LanguageToggle />
      </View>

      <Card style={{ backgroundColor: colors.primary, borderWidth: 0 }}>
        <Text style={{ color: colors.onPrimary, fontSize: 14, fontWeight: '900' }}>
          നമസ്കാരം, അഖിൽ! 👋
        </Text>
        <Text style={{ color: colors.onPrimaryMuted, fontSize: 10, marginTop: 3 }}>
          Degree Prelims & LDC 2026
        </Text>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
          <StatCard label="Daily Goal" value="28/45m" />
          <StatCard label="PYQs Solved" value="2,450" />
          <StatCard label="State Rank" value="#124" />
        </View>
      </Card>

      <Pressable
        accessibilityRole="button"
        onPress={() => router.push(screenHref('C11'))}
        style={{
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: radius.md,
          backgroundColor: colors.surface,
          padding: 13,
          flexDirection: 'row',
          justifyContent: 'space-between',
        }}
      >
        <Text style={{ color: colors.secondary, fontSize: 11 }}>🔍 Search PYQs, syllabus, alerts...</Text>
        <Text style={{ color: colors.cobalt, fontWeight: '800', fontSize: 11 }}>Search</Text>
      </Pressable>

      <Card
        style={{
          backgroundColor: colors.saffron,
          borderWidth: 0,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <View>
          <Text style={{ color: colors.onPrimary, fontSize: 10, fontWeight: '900' }}>⚡ LIVE DAILY QUIZ</Text>
          <Text style={{ color: colors.onPrimary, fontSize: 12, fontWeight: '800', marginTop: 3 }}>
            ഇന്നത്തെ ക്വിസ് ചലഞ്ച്
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push(screenHref('G6'))}
          style={{
            backgroundColor: colors.primary,
            borderRadius: radius.md,
            paddingHorizontal: 12,
            paddingVertical: 10,
          }}
        >
          <Text style={{ color: colors.onPrimary, fontSize: 11, fontWeight: '900' }}>Start →</Text>
        </Pressable>
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <SectionTitle>Continue Learning</SectionTitle>
          <Pressable accessibilityRole="link" onPress={() => router.push(screenHref('H1'))}>
            <Text style={{ color: colors.cobalt, fontSize: 11, fontWeight: '800' }}>Today's plan →</Text>
          </Pressable>
        </View>
        <View style={{ marginTop: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.text, fontWeight: '700', fontSize: 12 }}>Kerala Renaissance</Text>
            <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 3 }}>
              42% mastered • 34/120 questions
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push(screenHref('F5'))}
            style={{
              backgroundColor: colors.saffron,
              borderRadius: radius.md,
              paddingHorizontal: 12,
              paddingVertical: 9,
            }}
          >
            <Text style={{ color: colors.onPrimary, fontSize: 11, fontWeight: '800' }}>Resume</Text>
          </Pressable>
        </View>
      </Card>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <ActionCard title="PYQ Papers" subtitle="100k+ PYQs" onPress={() => router.push(screenHref('E1'))} />
        <ActionCard
          title="Mock Tests"
          subtitle="OMR Simulator"
          tone="saffron"
          onPress={() => router.push(screenHref('G1'))}
        />
        <ActionCard title="Question Bank" subtitle="Topic-wise" onPress={() => router.push(screenHref('F1'))} />
        <ActionCard
          title="Study Notes"
          subtitle="PDF & Audio"
          tone="emerald"
          onPress={() => router.push(screenHref('J1'))}
        />
      </View>
    </ScrollView>
  );
}
