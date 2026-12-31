import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CheckCircle2, Clock, FileText, KeyRound } from 'lucide-react-native';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { AppHeader, Card, LanguageToggle } from '../../components/ui/AppPrimitives';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { type ApiQuestion, catalogApiService, type PyqPaperSummary } from '../exams/services/catalogApiService';
import { openPdfInApp } from '../pdf/pdfViewerNavigation';

export function PyqPaperSetScreen({ paperId }: { paperId: string }) {
  const router = useRouter();
  const { colors, spacing, radius } = useAppTheme();
  const { language } = useTranslation();
  const isMl = language === 'ml';
  const [paper, setPaper] = useState<(PyqPaperSummary & { questions: ApiQuestion[] }) | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!paperId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await catalogApiService.fetchPyqPaperDetail(paperId);
      setPaper(data);
    } catch (err) {
      setError((err as ApiError).message ?? 'Unable to load question paper.');
    } finally {
      setLoading(false);
    }
  }, [paperId]);

  useEffect(() => {
    void load();
  }, [load]);

  const title = paper
    ? isMl
      ? paper.title_ml || paper.title_en
      : paper.title_en
    : 'Question Paper Set';
  const hasQpPdf = Boolean(paper?.question_paper?.available && paper?.question_paper?.view_url);
  const hasAkPdf = Boolean(paper?.answer_key?.available && paper?.answer_key?.view_url);
  const akStatus = paper?.answer_key?.verification_status;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }} edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title={isMl ? 'PYQ ചോദ്യപേപ്പർ' : 'PYQ Question Paper Set'}
        subtitle={paper ? `${paper.year} • ${paper.questions.length} Qs` : 'Loading...'}
        onBack={() => router.back()}
        right={<LanguageToggle />}
      />

      {loading && !paper ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <LoadingState message={isMl ? 'പേപ്പർ ലോഡ് ചെയ്യുന്നു...' : 'Loading question paper set...'} />
        </View>
      ) : error && !paper ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <ErrorState title="Unable to load paper" message={error} onRetry={() => void load()} />
        </View>
      ) : !paper ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <EmptyState
            title="Paper not found"
            description="This question paper is unavailable."
            actionLabel="Back"
            onAction={() => router.back()}
          />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, flexGrow: 1, paddingBottom: 32 }}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void load()} />}
        >
          <Card style={{ gap: 6, padding: spacing.lg }}>
            <Text style={{ color: colors.text, fontSize: 16, fontWeight: '800', lineHeight: 22 }}>{title}</Text>
            <Text style={{ color: colors.secondary, fontSize: 12 }}>
              {paper.year} • {paper.total_questions} {isMl ? 'ചോദ്യങ്ങൾ' : 'Questions'}
              {paper.duration_minutes ? ` • ${paper.duration_minutes} min` : ''}
              {paper.paper_code ? ` • ${paper.paper_code}` : ''}
            </Text>
            {paper.instructions ? (
              <Text style={{ color: colors.secondary, fontSize: 12, lineHeight: 18, marginTop: 4 }}>
                {paper.instructions}
              </Text>
            ) : null}
          </Card>

          {(hasQpPdf || hasAkPdf) ? (
            <Card style={{ gap: 10, padding: spacing.lg }}>
              <Text style={{ color: colors.text, fontSize: 13.5, fontWeight: '800' }}>
                {isMl ? 'PDF രേഖകൾ' : 'PDF Documents'}
              </Text>
              {hasQpPdf ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() =>
                    openPdfInApp(router, {
                      url: paper.question_paper!.view_url!,
                      title: `${title} (${paper.year})`,
                      attachmentId: `pyq-qp-${paper.id}`,
                      noteId: paper.id,
                      language: isMl ? 'ml' : 'en',
                      mimeType: 'application/pdf',
                    })
                  }
                  style={[styles.pdfAction, { backgroundColor: colors.primary, borderRadius: radius.md }]}
                >
                  <FileText size={16} color={colors.onPrimary} />
                  <Text style={{ color: colors.onPrimary, fontSize: 13, fontWeight: '800' }}>
                    {isMl ? 'ചോദ്യപേപ്പർ PDF കാണുക' : 'View Question Paper'}
                  </Text>
                </Pressable>
              ) : null}

              {hasAkPdf ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() =>
                    openPdfInApp(router, {
                      url: paper.answer_key!.view_url!,
                      title: `${title} — ${isMl ? 'ഉത്തരസൂചിക' : 'Answer Key'}`,
                      attachmentId: `pyq-ak-${paper.id}`,
                      noteId: paper.id,
                      language: isMl ? 'ml' : 'en',
                      mimeType: 'application/pdf',
                    })
                  }
                  style={[
                    styles.pdfAction,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.primary,
                      borderWidth: 1.5,
                      borderRadius: radius.md,
                    },
                  ]}
                >
                  {akStatus === 'officially_verified' ? (
                    <CheckCircle2 size={16} color={colors.emerald} />
                  ) : akStatus === 'pending_verification' ? (
                    <Clock size={16} color={colors.amber} />
                  ) : (
                    <KeyRound size={16} color={colors.primary} />
                  )}
                  <Text style={{ color: colors.primary, fontSize: 13, fontWeight: '800' }}>
                    {isMl ? 'ഉത്തരസൂചിക PDF കാണുക' : 'View Answer Key'}
                  </Text>
                </Pressable>
              ) : (
                <Text style={{ color: colors.secondary, fontSize: 12 }}>
                  {isMl ? 'ഉത്തരസൂചിക ലഭ്യമല്ല' : 'Answer Key Not Available'}
                </Text>
              )}

              {hasAkPdf ? (
                <Text style={{ color: colors.secondary, fontSize: 11.5 }}>
                  {akStatus === 'officially_verified'
                    ? isMl ? 'നില: ഔദ്യോഗികമായി സ്ഥിരീകരിച്ചത്' : 'Status: Officially Verified'
                    : akStatus === 'pending_verification'
                      ? isMl ? 'നില: സ്ഥിരീകരണം കാത്തിരിക്കുന്നു' : 'Status: Pending Verification'
                      : isMl ? 'നില: അപ്‌ലോഡ് ചെയ്തു (സ്ഥിരീകരിച്ചിട്ടില്ല)' : 'Status: Uploaded (Not yet verified)'}
                </Text>
              ) : null}
            </Card>
          ) : null}

          {paper.questions.length > 0 ? (
            <>
              <Pressable
                style={[styles.mockCta, { backgroundColor: colors.saffron }]}
                onPress={() => router.push('/G1' as Href)}
              >
                <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '800' }}>
                  {isMl ? 'ടൈംഡ് മോക്ക് ടെസ്റ്റായി ശ്രമിക്കുക →' : 'Attempt as Timed OMR Mock →'}
                </Text>
              </Pressable>

              {paper.questions.map((q, idx) => {
                const qText =
                  q.translations[language]?.body ||
                  q.translations.en?.body ||
                  q.translations.ml?.body ||
                  `Question ${idx + 1}`;
                return (
                  <Pressable
                    key={q.uuid}
                    onPress={() =>
                      router.push({
                        pathname: '/E10',
                        params: { paperId: paper.id, initialIndex: String(idx) },
                      } as Href)
                    }
                  >
                    <Card style={{ gap: 4, padding: spacing.lg }}>
                      <Text style={{ color: colors.cobalt, fontSize: 11, fontWeight: '800' }}>
                        Q{idx + 1} • Tap to Study Explanation →
                      </Text>
                      <Text style={{ color: colors.text, fontSize: 12.5, fontWeight: '600', lineHeight: 19 }}>
                        {qText}
                      </Text>
                    </Card>
                  </Pressable>
                );
              })}
            </>
          ) : !hasQpPdf ? (
            <EmptyState
              title="No questions attached"
              description="No published questions or PDFs were found in this paper."
              actionLabel="Refresh"
              onAction={() => void load()}
            />
          ) : null}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  pdfAction: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 14,
  },
  mockCta: {
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
  },
});
