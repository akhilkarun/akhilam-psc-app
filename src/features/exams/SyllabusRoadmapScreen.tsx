import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import {
  ChevronDown,
  ChevronRight,
  FileText,
  GraduationCap,
} from 'lucide-react-native';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { PrimaryButton } from '../../components/ui/AppPrimitives';
import { screenHref } from '../../config/routes';
import { useReferenceData } from '../../hooks/useReferenceData';
import { useTranslation } from '../../i18n';
import { useOnboardingStore } from '../../store/onboardingStore';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { openPdfInApp } from '../pdf/pdfViewerNavigation';
import {
  catalogApiService,
  type ExamSyllabusPayload,
} from './services/catalogApiService';

export function SyllabusRoadmapScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ examId?: string; categoryId?: string }>();
  const { colors, radius, spacing } = useAppTheme();
  const { language } = useTranslation();
  const isMl = language === 'ml';
  const { examinations } = useReferenceData();
  const primaryExamId = useOnboardingStore((state) => state.primaryExamId);

  const targetExam =
    examinations.find((e) => e.id === params.examId) ??
    examinations.find((e) => e.id === primaryExamId) ??
    examinations.find((e) => !params.categoryId || e.category_id === params.categoryId) ??
    examinations[0];

  const resolvedExamId = params.examId ?? targetExam?.id ?? '';

  const [syllabus, setSyllabus] = useState<ExamSyllabusPayload | null>(null);
  const [expandedSubjects, setExpandedSubjects] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const toggleSubject = (subjectId: string) => {
    setExpandedSubjects((prev) => ({
      ...prev,
      [subjectId]: !(prev[subjectId] ?? true),
    }));
  };

  const loadSyllabus = useCallback(async () => {
    if (!resolvedExamId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const payload = await catalogApiService.fetchExamSyllabus(resolvedExamId);
      setSyllabus(payload);
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load syllabus.');
    } finally {
      setLoading(false);
    }
  }, [resolvedExamId]);

  useEffect(() => {
    loadSyllabus().catch(() => undefined);
  }, [loadSyllabus]);

  if (loading && !syllabus) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', backgroundColor: colors.canvas }}>
        <LoadingState message={isMl ? 'സിലബസ് ലോഡ് ചെയ്യുന്നു...' : 'Loading exam syllabus...'} />
      </View>
    );
  }

  if (error && !syllabus) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.lg, backgroundColor: colors.canvas }}>
        <ErrorState
          title={isMl ? 'സിലബസ് ലഭ്യമല്ല' : 'Syllabus Unavailable'}
          message={error}
          onRetry={loadSyllabus}
        />
      </View>
    );
  }

  const examName = syllabus?.examination
    ? isMl
      ? syllabus.examination.name_ml || syllabus.examination.name_en
      : syllabus.examination.name_en
    : targetExam
      ? isMl
        ? targetExam.name_ml || targetExam.name_en
        : targetExam.name_en
      : isMl
        ? 'പരീക്ഷാ സിലബസ്'
        : 'Exam Syllabus';

  const summary = isMl
    ? syllabus?.summary_ml || syllabus?.summary_en
    : syllabus?.summary_en || syllabus?.summary_ml;

  const sections = syllabus?.pattern?.sections ?? [];
  const subjects = syllabus?.subjects ?? [];
  const hasAnyContent =
    Boolean(syllabus?.applicable) ||
    Boolean(syllabus?.syllabus_pdf_available && syllabus?.syllabus_pdf_url) ||
    sections.length > 0 ||
    subjects.length > 0 ||
    Boolean(summary?.trim());

  const openOfficialPdf = () => {
    if (!syllabus?.syllabus_pdf_url) return;
    openPdfInApp(router, {
      url: syllabus.syllabus_pdf_url,
      title: `${examName} — Syllabus`,
      attachmentId: `syllabus-${resolvedExamId}`,
      mimeType: 'application/pdf',
    });
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.canvas }}
      contentContainerStyle={{
        padding: spacing.lg,
        paddingBottom: spacing.xxl,
        gap: spacing.xl,
        flexGrow: 1,
      }}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={loadSyllabus} tintColor={colors.primary} />
      }
    >
      {/* Exam Masthead */}
      <View style={[styles.heroBand, { backgroundColor: colors.primary, borderRadius: radius.lg }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <GraduationCap size={16} color={colors.accentSoft} strokeWidth={2.2} />
          <Text style={styles.heroEyebrow}>
            {isMl ? 'പരീക്ഷാ സിലബസ്' : 'OFFICIAL SYLLABUS'}
            {syllabus?.version ? ` · v${syllabus.version}` : ''}
          </Text>
        </View>
        <Text style={styles.heroTitle}>{examName}</Text>
        {syllabus?.pattern ? (
          <Text style={styles.heroMeta}>
            {syllabus.pattern.total_questions} {isMl ? 'ചോദ്യങ്ങൾ' : 'Questions'} ·{' '}
            {syllabus.pattern.duration_minutes} {isMl ? 'മിനിറ്റ്' : 'Mins'} · -
            {syllabus.pattern.negative_ratio} {isMl ? 'നെഗറ്റീവ്' : 'Negative'}
          </Text>
        ) : null}
        {syllabus?.effective_from ? (
          <Text style={styles.heroMeta}>
            {isMl ? 'പ്രാബല്യ തീയതി' : 'Effective from'}: {syllabus.effective_from}
          </Text>
        ) : null}
      </View>

      {/* Official Syllabus PDF CTA */}
      {syllabus?.syllabus_pdf_available && syllabus.syllabus_pdf_url ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isMl ? 'ഔദ്യോഗിക സിലബസ് PDF തുറക്കുക' : 'Open Official Syllabus PDF'}
          onPress={openOfficialPdf}
          style={({ pressed }) => [
            styles.pdfRow,
            {
              backgroundColor: colors.surface,
              borderColor: colors.primaryBorder,
              borderRadius: radius.lg,
              opacity: pressed ? 0.88 : 1,
            },
          ]}
        >
          <View style={[styles.iconBox, { backgroundColor: colors.primarySoft, borderRadius: radius.md }]}>
            <FileText size={20} color={colors.primary} strokeWidth={2} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ color: colors.text, fontSize: 14.5, fontWeight: '700' }}>
              {isMl ? 'ഔദ്യോഗിക സിലബസ് PDF' : 'Official Syllabus PDF'}
            </Text>
            <Text style={{ color: colors.secondary, fontSize: 12 }}>
              {isMl ? 'പൂർണ്ണ സിലബസും മാർക്ക് വിതരണവും വായിക്കുക' : 'Open the complete bilingual syllabus document'}
            </Text>
          </View>
          <ChevronRight size={18} color={colors.primary} strokeWidth={2} />
        </Pressable>
      ) : null}

      {/* Summary Note */}
      {summary ? (
        <View
          style={{
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderWidth: 1,
            borderRadius: radius.lg,
            padding: 14,
            gap: 6,
          }}
        >
          <Text style={[styles.sectionEyebrow, { color: colors.textMuted }]}>
            {isMl ? 'സംഗ്രഹം' : 'OVERVIEW'}
          </Text>
          <Text style={{ color: colors.text, fontSize: 14, lineHeight: isMl ? 23 : 21 }}>
            {summary}
          </Text>
        </View>
      ) : null}

      {/* Mark Distribution Table */}
      {sections.length > 0 ? (
        <View style={{ gap: 8 }}>
          <Text style={[styles.sectionEyebrow, { color: colors.textMuted, paddingHorizontal: 4 }]}>
            {isMl ? 'മാർക്ക് വിതരണം' : 'MARK DISTRIBUTION'}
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
            {sections.map((section, idx) => {
              const isLast = idx === sections.length - 1;
              return (
                <View
                  key={`sec-${idx}`}
                  style={[
                    styles.markRow,
                    !isLast && {
                      borderBottomWidth: StyleSheet.hairlineWidth,
                      borderBottomColor: colors.divider,
                    },
                  ]}
                >
                  <Text style={{ color: colors.text, fontSize: 13.5, fontWeight: '600', flex: 1 }}>
                    {section.subject ?? section.name ?? `Section ${idx + 1}`}
                  </Text>
                  <Text
                    style={{
                      color: colors.primary,
                      fontSize: 13.5,
                      fontWeight: '800',
                      fontVariant: ['tabular-nums'],
                    }}
                  >
                    {section.marks ?? section.questions ?? '-'} {isMl ? 'മാർക്ക്' : 'marks'}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      ) : null}

      {/* Subject → Chapter → Topic Tree */}
      {subjects.length > 0 ? (
        <View style={{ gap: 10 }}>
          <Text style={[styles.sectionEyebrow, { color: colors.textMuted, paddingHorizontal: 4 }]}>
            {isMl ? 'വിഷയാധിഷ്ഠിത സിലബസ്' : 'SUBJECT-WISE SYLLABUS'}
          </Text>

          {subjects.map((subject) => {
            const title = isMl ? subject.name_ml || subject.name_en : subject.name_en;
            const isExpanded = expandedSubjects[subject.id] ?? true;
            return (
              <View
                key={subject.id}
                style={{
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderWidth: 1,
                  borderRadius: radius.lg,
                  overflow: 'hidden',
                }}
              >
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ expanded: isExpanded }}
                  onPress={() => toggleSubject(subject.id)}
                  style={styles.subjectHeader}
                >
                  {isExpanded ? (
                    <ChevronDown size={18} color={colors.primary} strokeWidth={2.2} />
                  ) : (
                    <ChevronRight size={18} color={colors.textMuted} strokeWidth={2} />
                  )}
                  <Text style={{ color: colors.text, fontSize: 15, fontWeight: '700', flex: 1 }}>
                    {title}
                  </Text>
                  {subject.weightage ? (
                    <View
                      style={{
                        backgroundColor: colors.accentSoft,
                        paddingHorizontal: 9,
                        paddingVertical: 3,
                        borderRadius: radius.pill,
                      }}
                    >
                      <Text style={{ color: colors.accent, fontSize: 11.5, fontWeight: '700' }}>
                        {subject.weightage} {isMl ? 'മാർക്ക്' : 'marks'}
                      </Text>
                    </View>
                  ) : null}
                </Pressable>

                {isExpanded ? (
                  <View
                    style={{
                      borderTopWidth: StyleSheet.hairlineWidth,
                      borderTopColor: colors.divider,
                      paddingHorizontal: 14,
                      paddingVertical: 10,
                      gap: 10,
                    }}
                  >
                    {(subject.chapters ?? []).map((chapter) => (
                      <View key={chapter.id} style={{ gap: 4 }}>
                        <Text style={{ color: colors.primary, fontSize: 13.5, fontWeight: '700' }}>
                          {isMl ? chapter.name_ml || chapter.name_en : chapter.name_en}
                        </Text>
                        {(chapter.topics ?? []).map((topic) => (
                          <Pressable
                            key={topic.id}
                            accessibilityRole="button"
                            onPress={() => router.push(`/topics/${topic.id}` as Href)}
                            style={({ pressed }) => ({
                              flexDirection: 'row',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              paddingVertical: 6,
                              paddingHorizontal: 8,
                              borderRadius: radius.sm,
                              backgroundColor: pressed ? colors.surfaceSubtle : 'transparent',
                            })}
                          >
                            <Text style={{ color: colors.text, fontSize: 13.5, flex: 1 }}>
                              • {isMl ? topic.name_ml || topic.name_en : topic.name_en}
                            </Text>
                            <ChevronRight size={15} color={colors.textMuted} />
                          </Pressable>
                        ))}
                      </View>
                    ))}
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>
      ) : null}

      {!hasAnyContent ? (
        <EmptyState
          title={isMl ? 'സിലബസ് പ്രസിദ്ധീകരിച്ചിട്ടില്ല' : 'Syllabus not yet published'}
          description={
            isMl
              ? 'ഈ പരീക്ഷയുടെ സിലബസ് ഉടൻ ലഭ്യമാകും.'
              : 'Syllabus details for this examination will appear here once published.'
          }
          actionLabel={isMl ? 'വിഷയങ്ങൾ കാണുക' : 'Browse Subjects'}
          onAction={() => router.push('/subjects' as Href)}
        />
      ) : null}

      <PrimaryButton
        label={isMl ? 'ചോദ്യങ്ങൾ പരിശീലിക്കുക' : 'Practice Questions'}
        onPress={() => router.push(screenHref('F1'))}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  heroBand: {
    padding: 18,
    gap: 6,
  },
  heroEyebrow: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
  },
  heroMeta: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 12.5,
    fontWeight: '500',
  },
  pdfRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderWidth: 1,
  },
  iconBox: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionEyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  markRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  subjectHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 13,
    minHeight: 50,
  },
});
