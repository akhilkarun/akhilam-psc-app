import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { AppHeader, Card, LanguageToggle } from '../../components/ui/AppPrimitives';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { type ApiQuestion, catalogApiService, type PyqPaperSummary } from '../exams/services/catalogApiService';

export function PyqPaperSetScreen({ paperId }: { paperId: string }) {
  const router = useRouter();
  const { colors, spacing } = useAppTheme();
  const { language } = useTranslation();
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

  const title = paper ? (language === 'ml' ? paper.title_ml || paper.title_en : paper.title_en) : 'Question Paper Set';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }} edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="PYQ Question Paper Set"
        subtitle={paper ? `${paper.year} • ${paper.questions.length} Qs` : 'Loading...'}
        onBack={() => router.back()}
        right={<LanguageToggle />}
      />

      {loading && !paper ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <LoadingState message="Loading question paper set..." />
        </View>
      ) : error && !paper ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <ErrorState title="Unable to load paper" message={error} onRetry={() => void load()} />
        </View>
      ) : !paper ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <EmptyState title="Paper not found" description="This question paper is unavailable." actionLabel="Back" onAction={() => router.back()} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: spacing.md, gap: 10, flexGrow: 1 }}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void load()} />}
        >
          <Card style={{ gap: 6 }}>
            <Text style={{ color: colors.text, fontSize: 15, fontWeight: '800' }}>{title}</Text>
            <Text style={{ color: colors.secondary, fontSize: 12 }}>
              {paper.year} • {paper.questions.length} Questions • {paper.answer_key_status.toUpperCase()} Key
            </Text>
          </Card>

          <Pressable
            style={[styles.mockCta, { backgroundColor: colors.saffron }]}
            onPress={() => router.push('/G1' as Href)}
          >
            <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '800' }}>
              Attempt as Timed OMR Mock →
            </Text>
          </Pressable>

          {paper.questions.length === 0 ? (
            <EmptyState title="No questions attached" description="No published questions were found in this paper." actionLabel="Refresh" onAction={() => void load()} />
          ) : (
            paper.questions.map((q, idx) => {
              const qText = q.translations[language]?.body || q.translations.en?.body || q.translations.ml?.body || `Question ${idx + 1}`;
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
                  <Card style={{ gap: 4 }}>
                    <Text style={{ color: colors.cobalt, fontSize: 11, fontWeight: '800' }}>
                      Q{idx + 1} • Tap to Study Explanation →
                    </Text>
                    <Text style={{ color: colors.text, fontSize: 12, fontWeight: '600', lineHeight: 18 }}>
                      {qText}
                    </Text>
                  </Card>
                </Pressable>
              );
            })
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  mockCta: {
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
  },
});
