import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { CheckCircle2, Clock, FileText, KeyRound } from 'lucide-react-native';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { Card } from '../../components/ui/AppPrimitives';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { catalogApiService, type PyqPaperSummary } from '../exams/services/catalogApiService';
import { openPdfInApp } from '../pdf/pdfViewerNavigation';

function getAnswerKeyLabel(
  status: string | undefined,
  available: boolean,
  isMl: boolean,
): { text: string; tone: 'success' | 'warning' | 'info' | 'muted' } {
  if (!available) {
    return {
      text: isMl ? 'ഉത്തരസൂചിക ലഭ്യമല്ല' : 'Answer Key Not Available',
      tone: 'muted',
    };
  }
  switch (status) {
    case 'officially_verified':
      return {
        text: isMl ? 'ഔദ്യോഗികമായി സ്ഥിരീകരിച്ചത്' : 'Officially Verified',
        tone: 'success',
      };
    case 'pending_verification':
      return {
        text: isMl ? 'സ്ഥിരീകരണം കാത്തിരിക്കുന്നു' : 'Pending Verification',
        tone: 'warning',
      };
    default:
      return {
        text: isMl ? 'ഉത്തരസൂചിക ലഭ്യമാണ്' : 'Answer Key Available',
        tone: 'info',
      };
  }
}

export function PyqLibraryScreen() {
  const router = useRouter();
  const { colors, radius, spacing } = useAppTheme();
  const { language } = useTranslation();
  const isMl = language === 'ml';
  const [filter, setFilter] = useState('');
  const [selectedYear, setSelectedYear] = useState<number | undefined>(undefined);
  const [papers, setPapers] = useState<PyqPaperSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPapers = useCallback(async (q?: string, yearOverride?: number) => {
    setLoading(true);
    setError(null);
    try {
      const parsedYear = yearOverride ?? (q && /^\d{4}$/.test(q.trim()) ? Number(q.trim()) : undefined);
      const list = await catalogApiService.fetchPyqPapers({
        q: q && !/^\d{4}$/.test(q.trim()) ? q : undefined,
        year: parsedYear,
      });
      setPapers(list);
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load previous year papers.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadPapers(filter, selectedYear).catch(() => undefined);
    }, 300);
    return () => clearTimeout(timer);
  }, [filter, selectedYear, loadPapers]);

  return (
    <ScrollView
      contentContainerStyle={{ padding: spacing.md, gap: 12, flexGrow: 1, paddingBottom: 32 }}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={() => loadPapers(filter, selectedYear)} />}
    >
      <TextInput
        accessibilityLabel="Filter PYQ papers"
        value={filter}
        onChangeText={setFilter}
        placeholder={isMl ? 'വർഷം, കോഡ്, അല്ലെങ്കിൽ പരീക്ഷ തിരയുക' : 'Filter by year (e.g. 2024), code, or exam'}
        placeholderTextColor={colors.secondary}
        style={{
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: radius.md,
          padding: 12,
          backgroundColor: colors.surface,
          color: colors.text,
          fontSize: 12.5,
        }}
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ flexGrow: 0 }}
        contentContainerStyle={{ gap: 8, alignItems: 'center' }}
      >
        {[undefined, 2026, 2025, 2024, 2023].map((yr) => {
          const active = selectedYear === yr;
          return (
            <Pressable
              key={yr ?? 'all'}
              accessibilityRole="button"
              onPress={() => setSelectedYear(yr)}
              style={{
                paddingHorizontal: 12,
                paddingVertical: 7,
                borderRadius: 999,
                borderWidth: 1,
                borderColor: active ? colors.primary : colors.border,
                backgroundColor: active ? colors.primary : colors.surface,
              }}
            >
              <Text style={{ color: active ? colors.onPrimary : colors.text, fontSize: 11, fontWeight: '700' }}>
                {yr ? String(yr) : isMl ? 'എല്ലാ വർഷവും' : 'All Years'}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {loading && papers.length === 0 ? (
        <View style={{ flex: 1, justifyContent: 'center', paddingVertical: spacing.xl }}>
          <LoadingState message={isMl ? 'പേപ്പറുകൾ ലോഡ് ചെയ്യുന്നു...' : 'Loading PYQ library...'} />
        </View>
      ) : error && papers.length === 0 ? (
        <ErrorState title="PYQ Library Unavailable" message={error} onRetry={() => loadPapers(filter, selectedYear)} />
      ) : papers.length === 0 ? (
        <EmptyState
          title="No papers found"
          description="No previous year question papers matched your filter."
          actionLabel="Clear Filter"
          onAction={() => {
            setFilter('');
            setSelectedYear(undefined);
          }}
        />
      ) : (
        papers.map((paper) => {
          const title = isMl ? paper.title_ml || paper.title_en : paper.title_en;
          const examName = paper.examination
            ? isMl
              ? paper.examination.name_ml || paper.examination.name_en
              : paper.examination.name_en
            : null;
          const hasQpPdf = Boolean(paper.question_paper?.available && paper.question_paper?.view_url);
          const hasAkPdf = Boolean(paper.answer_key?.available && paper.answer_key?.view_url);
          const akMeta = getAnswerKeyLabel(paper.answer_key?.verification_status, hasAkPdf, isMl);
          const akColors =
            akMeta.tone === 'success'
              ? { bg: colors.successBg, border: colors.successBorder, text: colors.successText }
              : akMeta.tone === 'warning'
                ? { bg: colors.warningBg, border: colors.warningBorder, text: colors.amber }
                : akMeta.tone === 'info'
                  ? { bg: colors.infoBg, border: colors.infoBorder, text: colors.primary }
                  : { bg: colors.slate100, border: colors.border, text: colors.secondary };

          return (
            <Card key={paper.id} style={{ gap: 10, padding: spacing.lg }}>
              <View style={{ gap: 4 }}>
                <Text style={{ color: colors.text, fontSize: 14, fontWeight: '800', lineHeight: 20 }}>
                  {title}
                </Text>
                <Text style={{ color: colors.secondary, fontSize: 11.5 }}>
                  {examName ? `${examName} · ` : ''}
                  {paper.year} · {paper.total_questions} Qs
                  {paper.paper_code ? ` · ${paper.paper_code}` : ''}
                </Text>
              </View>

              <View style={styles.chipRow}>
                {hasQpPdf ? (
                  <View style={[styles.chip, { backgroundColor: colors.infoBg, borderColor: colors.infoBorder }]}>
                    <FileText size={12} color={colors.primary} />
                    <Text style={{ color: colors.primary, fontSize: 10.5, fontWeight: '700' }}>
                      {isMl ? 'ചോദ്യപേപ്പർ PDF' : 'Question Paper PDF'}
                    </Text>
                  </View>
                ) : null}
                <View style={[styles.chip, { backgroundColor: akColors.bg, borderColor: akColors.border }]}>
                  {akMeta.tone === 'success' ? (
                    <CheckCircle2 size={12} color={akColors.text} />
                  ) : akMeta.tone === 'warning' ? (
                    <Clock size={12} color={akColors.text} />
                  ) : (
                    <KeyRound size={12} color={akColors.text} />
                  )}
                  <Text style={{ color: akColors.text, fontSize: 10.5, fontWeight: '700' }}>
                    {akMeta.text}
                  </Text>
                </View>
              </View>

              {(hasQpPdf || hasAkPdf) ? (
                <View style={styles.btnRow}>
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
                      style={[styles.pdfBtn, { backgroundColor: colors.primary, borderRadius: radius.md }]}
                    >
                      <FileText size={14} color={colors.onPrimary} />
                      <Text style={{ color: colors.onPrimary, fontSize: 11.5, fontWeight: '800' }}>
                        {isMl ? 'ചോദ്യപേപ്പർ കാണുക' : 'View Question Paper'}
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
                        styles.pdfBtn,
                        {
                          backgroundColor: colors.surface,
                          borderColor: colors.primary,
                          borderWidth: 1.4,
                          borderRadius: radius.md,
                        },
                      ]}
                    >
                      <KeyRound size={14} color={colors.primary} />
                      <Text style={{ color: colors.primary, fontSize: 11.5, fontWeight: '800' }}>
                        {isMl ? 'ഉത്തരസൂചിക കാണുക' : 'View Answer Key'}
                      </Text>
                    </Pressable>
                  ) : null}
                </View>
              ) : null}

              <View style={styles.btnRow}>
                {paper.creation_mode !== 'pdf' ? (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => router.push({ pathname: '/E10', params: { paperId: paper.id } } as Href)}
                    style={[styles.actionBtn, { backgroundColor: colors.saffron, borderRadius: radius.md }]}
                  >
                    <Text style={{ color: colors.onPrimary, fontSize: 11.5, fontWeight: '800' }}>
                      {isMl ? 'പ്രാക്ടീസ്' : 'Practice'}
                    </Text>
                  </Pressable>
                ) : null}
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push(`/pyq/${paper.id}` as Href)}
                  style={[
                    styles.actionBtn,
                    { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md },
                  ]}
                >
                  <Text style={{ color: colors.text, fontSize: 11.5, fontWeight: '800' }}>
                    {isMl ? 'വിശദാംശങ്ങൾ →' : 'Open Set →'}
                  </Text>
                </Pressable>
              </View>
            </Card>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 8,
  },
  pdfBtn: {
    flex: 1,
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 10,
  },
  actionBtn: {
    flex: 1,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
