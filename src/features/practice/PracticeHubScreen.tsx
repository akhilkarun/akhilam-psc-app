import { type ComponentType } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import {
  BookOpenCheck,
  ChevronRight,
  ClipboardCheck,
  FileText,
  Flame,
  History,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react-native';
import { AppHeader } from '../../components/ui/AppPrimitives';
import { AppShell } from '../../layouts/AppShell';
import { useAppStore } from '../../store/appStore';
import { useAppTheme } from '../../theme';

type PracticeItem = {
  id: string;
  titleEn: string;
  titleMl: string;
  descEn: string;
  descMl: string;
  icon: ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  tone: 'primary' | 'accent' | 'secondary' | 'danger';
  route: Href;
};

const CORE_PRACTICE_ITEMS: readonly PracticeItem[] = [
  {
    id: 'mock-tests',
    titleEn: 'Mock Tests',
    titleMl: 'മോക്ക് ടെസ്റ്റുകൾ',
    descEn: 'Full-length timed exams with rank & negative marking',
    descMl: 'സമയബന്ധിത പരീക്ഷകളും റാങ്ക് വിശകലനവും',
    icon: ClipboardCheck,
    tone: 'primary',
    route: '/G1' as Href,
  },
  {
    id: 'question-bank',
    titleEn: 'Question Bank',
    titleMl: 'ചോദ്യബാങ്ക്',
    descEn: 'Practice chapter-wise and subject-wise questions',
    descMl: 'വിഷയവും അധ്യായവും തിരിച്ച് പരിശീലിക്കുക',
    icon: BookOpenCheck,
    tone: 'secondary',
    route: '/F1' as Href,
  },
  {
    id: 'topic-quiz',
    titleEn: 'Custom Topic Quiz',
    titleMl: 'കസ്റ്റം ടോപ്പിക് ക്വിസ്',
    descEn: 'Build your own focused quiz by topic and count',
    descMl: 'ഇഷ്ടമുള്ള വിഷയങ്ങളിൽ ക്വിസ് തയ്യാറാക്കുക',
    icon: SlidersHorizontal,
    tone: 'primary',
    route: '/topic-quiz' as Href,
  },
  {
    id: 'mistakes',
    titleEn: 'Mistake Pool',
    titleMl: 'തെറ്റിയ ചോദ്യങ്ങൾ',
    descEn: 'Re-attempt questions you answered incorrectly',
    descMl: 'മുമ്പ് തെറ്റിയ ചോദ്യങ്ങൾ വീണ്ടും പരിശീലിക്കുക',
    icon: RotateCcw,
    tone: 'danger',
    route: '/bookmarks/mistakes' as Href,
  },
  {
    id: 'mock-history',
    titleEn: 'Test History',
    titleMl: 'പരീക്ഷാ ചരിത്രം',
    descEn: 'Review past mock scores and answer sheets',
    descMl: 'കഴിഞ്ഞ പരീക്ഷകളുടെ സ്കോറും ഉത്തരങ്ങളും',
    icon: History,
    tone: 'secondary',
    route: '/G23' as Href,
  },
];

export function PracticeHubScreen() {
  const router = useRouter();
  const { colors, radius, spacing } = useAppTheme();
  const language = useAppStore((state) => state.language);
  const isMl = language === 'ml';

  const getToneColors = (tone: PracticeItem['tone']) => {
    switch (tone) {
      case 'accent':
        return { fg: colors.accent, bg: colors.accentSoft };
      case 'danger':
        return { fg: colors.danger, bg: colors.dangerBg };
      case 'secondary':
        return { fg: colors.secondaryBrand, bg: colors.secondaryBrandSoft };
      default:
        return { fg: colors.primary, bg: colors.primarySoft };
    }
  };

  return (
    <AppShell
      currentScreen="F1"
      header={
        <AppHeader
          title={isMl ? 'പരിശീലനം' : 'Practice'}
          subtitle={
            isMl ? 'ക്വിസ്, മോക്ക് ടെസ്റ്റുകൾ & ചോദ്യബാങ്ക്' : 'Quizzes, Mock Tests & Question Bank'
          }
          showBack={false}
        />
      }
    >
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.canvas }}
        contentContainerStyle={{
          padding: spacing.lg,
          paddingBottom: spacing.xxl,
          gap: spacing.xl,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Featured Daily Quiz Band */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isMl ? 'ഇന്നത്തെ ഡെയ്‌ലി ക്വിസ്' : "Today's Daily Quiz"}
          onPress={() => router.push('/daily-quiz' as Href)}
          style={({ pressed }) => [
            styles.dailyBand,
            {
              backgroundColor: colors.primary,
              borderRadius: radius.lg,
              opacity: pressed ? 0.92 : 1,
            },
          ]}
        >
          <View style={styles.dailyIconWrap}>
            <Flame size={22} color={colors.accentSoft} strokeWidth={2.2} />
          </View>
          <View style={{ flex: 1, gap: 3 }}>
            <Text style={styles.dailyEyebrow}>
              {isMl ? 'ദൈനംദിന പരിശീലനം' : 'DAILY PRACTICE'}
            </Text>
            <Text style={styles.dailyTitle}>
              {isMl ? 'ഇന്നത്തെ ഡെയ്‌ലി ക്വിസ്' : "Today's Daily Quiz"}
            </Text>
            <Text style={styles.dailySub}>
              {isMl
                ? 'വേഗത്തിൽ 10 ചോദ്യങ്ങൾ പരിശീലിച്ച് സ്ട്രീക്ക് നിലനിർത്തുക'
                : 'Quick timed questions to sharpen speed and keep your streak'}
            </Text>
          </View>
          <ChevronRight size={20} color="#FFFFFF" strokeWidth={2} />
        </Pressable>

        {/* Core Practice Section */}
        <View style={{ gap: 8 }}>
          <Text
            style={{
              color: colors.textMuted,
              fontSize: 11,
              fontWeight: '700',
              letterSpacing: 0.8,
              textTransform: 'uppercase',
              paddingHorizontal: 4,
            }}
          >
            {isMl ? 'പരിശീലന വിഭാഗങ്ങൾ' : 'Practice Modes'}
          </Text>

          <View
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderWidth: 1,
              borderRadius: radius.lg,
              overflow: 'hidden',
            }}
          >
            {CORE_PRACTICE_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              const tone = getToneColors(item.tone);
              const isLast = idx === CORE_PRACTICE_ITEMS.length - 1;
              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  accessibilityLabel={isMl ? item.titleMl : item.titleEn}
                  onPress={() => router.push(item.route)}
                  style={({ pressed }) => [
                    styles.row,
                    !isLast && {
                      borderBottomWidth: StyleSheet.hairlineWidth,
                      borderBottomColor: colors.divider,
                    },
                    { backgroundColor: pressed ? colors.surfaceSubtle : 'transparent' },
                  ]}
                >
                  <View
                    style={[
                      styles.iconBox,
                      { backgroundColor: tone.bg, borderRadius: radius.md },
                    ]}
                  >
                    <Icon size={19} color={tone.fg} strokeWidth={1.9} />
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={{ color: colors.text, fontSize: 15, fontWeight: '700' }}>
                      {isMl ? item.titleMl : item.titleEn}
                    </Text>
                    <Text style={{ color: colors.secondary, fontSize: 12.5, lineHeight: 18 }}>
                      {isMl ? item.descMl : item.descEn}
                    </Text>
                  </View>
                  <ChevronRight size={18} color={colors.textMuted} strokeWidth={1.8} />
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Separate PYQ Library Entry */}
        <View style={{ gap: 8 }}>
          <Text
            style={{
              color: colors.textMuted,
              fontSize: 11,
              fontWeight: '700',
              letterSpacing: 0.8,
              textTransform: 'uppercase',
              paddingHorizontal: 4,
            }}
          >
            {isMl ? 'മുൻവർഷ ചോദ്യപേപ്പറുകൾ' : 'Previous Year Papers (PYQ)'}
          </Text>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isMl ? 'PYQ ലൈബ്രറി തുറക്കുക' : 'Open PYQ Library'}
            onPress={() => router.push('/E1' as Href)}
            style={({ pressed }) => [
              styles.row,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderWidth: 1,
                borderRadius: radius.lg,
                opacity: pressed ? 0.88 : 1,
              },
            ]}
          >
            <View
              style={[
                styles.iconBox,
                { backgroundColor: colors.accentSoft, borderRadius: radius.md },
              ]}
            >
              <FileText size={19} color={colors.accent} strokeWidth={1.9} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ color: colors.text, fontSize: 15, fontWeight: '700' }}>
                {isMl ? 'PYQ ലൈബ്രറി' : 'PYQ Library'}
              </Text>
              <Text style={{ color: colors.secondary, fontSize: 12.5, lineHeight: 18 }}>
                {isMl
                  ? 'ഔദ്യോഗിക മുൻവർഷ ചോദ്യപേപ്പറുകളും ഉത്തരസൂചികയും'
                  : 'Browse official Kerala PSC question papers & answer keys'}
              </Text>
            </View>
            <ChevronRight size={18} color={colors.textMuted} strokeWidth={1.8} />
          </Pressable>
        </View>
      </ScrollView>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  dailyBand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
  },
  dailyIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dailyEyebrow: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  dailyTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
  },
  dailySub: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 12.5,
    lineHeight: 18,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    minHeight: 62,
  },
  iconBox: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
