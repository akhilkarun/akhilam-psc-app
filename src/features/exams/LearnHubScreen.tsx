import { type ComponentType } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import {
  BookOpen,
  BookText,
  ChevronRight,
  GraduationCap,
  Headphones,
  Newspaper,
  NotebookPen,
  PlayCircle,
} from 'lucide-react-native';
import { AppHeader } from '../../components/ui/AppPrimitives';
import { useReferenceData } from '../../hooks/useReferenceData';
import { AppShell } from '../../layouts/AppShell';
import { useAppStore } from '../../store/appStore';
import { useOnboardingStore } from '../../store/onboardingStore';
import { useAppTheme } from '../../theme';

type LearnItem = {
  id: string;
  titleEn: string;
  titleMl: string;
  descEn: string;
  descMl: string;
  icon: ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  tone: 'primary' | 'secondary' | 'accent';
  route: Href;
};

const LEARN_ITEMS: readonly LearnItem[] = [
  {
    id: 'subjects',
    titleEn: 'Subjects & Topics',
    titleMl: 'വിഷയങ്ങളും ടോപ്പിക്കുകളും',
    descEn: 'Browse subject → chapter → topic hierarchy',
    descMl: 'വിഷയം, അധ്യായം, ടോപ്പിക് ക്രമത്തിൽ പഠിക്കുക',
    icon: BookText,
    tone: 'primary',
    route: '/subjects' as Href,
  },
  {
    id: 'notes',
    titleEn: 'Study Materials & Notes',
    titleMl: 'പഠന നോട്ടുകളും PDF-കളും',
    descEn: 'Bilingual notes, revision capsules & PDF documents',
    descMl: 'ദ്വിഭാഷാ നോട്ടുകളും റിവിഷൻ കാപ്സ്യൂളുകളും',
    icon: BookOpen,
    tone: 'secondary',
    route: '/J1' as Href,
  },
  {
    id: 'video-classes',
    titleEn: 'Video Classes',
    titleMl: 'വീഡിയോ ക്ലാസുകൾ',
    descEn: 'Structured topic lessons by expert instructors',
    descMl: 'വിദഗ്ധർ തയ്യാറാക്കിയ വീഡിയോ ക്ലാസുകൾ',
    icon: PlayCircle,
    tone: 'primary',
    route: '/classes' as Href,
  },
  {
    id: 'audio-lessons',
    titleEn: 'Audio Lessons',
    titleMl: 'ഓഡിയോ പാഠങ്ങൾ',
    descEn: 'Listen & revise anywhere with audio summaries',
    descMl: 'യാത്രയ്ക്കിടയിലും കേട്ടു പഠിക്കുക',
    icon: Headphones,
    tone: 'accent',
    route: '/classes/audio' as Href,
  },
  {
    id: 'current-affairs',
    titleEn: 'Current Affairs',
    titleMl: 'ആനുകാലിക വിഷയങ്ങൾ',
    descEn: 'Daily PSC news digests and key highlights',
    descMl: 'പ്രതിദിന ആനുകാലിക വിവരങ്ങൾ',
    icon: Newspaper,
    tone: 'secondary',
    route: '/current-affairs' as Href,
  },
  {
    id: 'personal-notes',
    titleEn: 'My Personal Notes',
    titleMl: 'എന്റെ കുറിപ്പുകൾ',
    descEn: 'Save your own revision notes and reminders',
    descMl: 'സ്വന്തം പഠന കുറിപ്പുകൾ സൂക്ഷിക്കുക',
    icon: NotebookPen,
    tone: 'primary',
    route: '/J7' as Href,
  },
];

export function LearnHubScreen() {
  const router = useRouter();
  const { colors, radius, spacing } = useAppTheme();
  const language = useAppStore((state) => state.language);
  const primaryExamId = useOnboardingStore((state) => state.primaryExamId);
  const { examinations } = useReferenceData();
  const isMl = language === 'ml';

  const targetExam =
    examinations.find((e) => e.id === primaryExamId) ?? examinations[0];

  const syllabusRoute = (
    targetExam?.id ? `/D7?examId=${targetExam.id}` : '/D7'
  ) as Href;

  const targetExamName = targetExam
    ? isMl
      ? targetExam.name_ml || targetExam.name_en
      : targetExam.name_en
    : isMl
      ? 'തിരഞ്ഞെടുത്ത പരീക്ഷ'
      : 'Selected Examination';

  const getToneColors = (tone: LearnItem['tone']) => {
    switch (tone) {
      case 'accent':
        return { fg: colors.accent, bg: colors.accentSoft };
      case 'secondary':
        return { fg: colors.secondaryBrand, bg: colors.secondaryBrandSoft };
      default:
        return { fg: colors.primary, bg: colors.primarySoft };
    }
  };

  return (
    <AppShell
      currentScreen="D1"
      header={
        <AppHeader
          title={isMl ? 'പഠിക്കുക' : 'Learn'}
          subtitle={
            isMl
              ? 'സിലബസ്, വിഷയങ്ങൾ, നോട്ടുകൾ & ക്ലാസുകൾ'
              : 'Syllabus, Subjects, Notes & Classes'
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
        {/* Selected Exam Syllabus Band */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isMl ? 'പരീക്ഷാ സിലബസ് കാണുക' : 'View selected exam syllabus'}
          onPress={() => router.push(syllabusRoute)}
          style={({ pressed }) => [
            styles.syllabusBand,
            {
              backgroundColor: colors.primary,
              borderRadius: radius.lg,
              opacity: pressed ? 0.92 : 1,
            },
          ]}
        >
          <View style={styles.syllabusIcon}>
            <GraduationCap size={22} color={colors.accentSoft} strokeWidth={2.2} />
          </View>
          <View style={{ flex: 1, gap: 3 }}>
            <Text style={styles.eyebrow}>
              {isMl ? 'പരീക്ഷാ സിലബസ് & മാർക്ക് വിതരണം' : 'EXAM SYLLABUS & ROADMAP'}
            </Text>
            <Text numberOfLines={1} style={styles.bandTitle}>
              {targetExamName}
            </Text>
            <Text style={styles.bandSub}>
              {isMl
                ? 'ഔദ്യോഗിക സിലബസ്, മാർക്ക് വിതരണം, അധ്യായങ്ങൾ എന്നിവ കാണുക'
                : 'View official syllabus PDF, marks & subject-wise topics'}
            </Text>
          </View>
          <ChevronRight size={20} color="#FFFFFF" strokeWidth={2} />
        </Pressable>

        {/* Core Learning Resources */}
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
            {isMl ? 'പഠന വിഭാഗങ്ങൾ' : 'Study Library'}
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
            {LEARN_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              const tone = getToneColors(item.tone);
              const isLast = idx === LEARN_ITEMS.length - 1;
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
      </ScrollView>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  syllabusBand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
  },
  syllabusIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyebrow: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  bandTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
  },
  bandSub: {
    color: 'rgba(255,255,255,0.86)',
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
