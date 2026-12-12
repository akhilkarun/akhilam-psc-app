import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, TextInput, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { Card } from '../../components/ui/AppPrimitives';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { catalogApiService, type PyqPaperSummary } from '../exams/services/catalogApiService';

export function PyqLibraryScreen() {
  const router = useRouter();
  const { colors, radius, spacing } = useAppTheme();
  const { language } = useTranslation();
  const [filter, setFilter] = useState('');
  const [papers, setPapers] = useState<PyqPaperSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPapers = useCallback(async (q?: string) => {
    setLoading(true);
    setError(null);
    try {
      const parsedYear = q && /^\d{4}$/.test(q.trim()) ? Number(q.trim()) : undefined;
      const list = await catalogApiService.fetchPyqPapers({
        q: parsedYear ? undefined : q,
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
      loadPapers(filter).catch(() => undefined);
    }, 300);
    return () => clearTimeout(timer);
  }, [filter, loadPapers]);

  return (
    <ScrollView
      contentContainerStyle={{ padding: spacing.md, gap: 10, flexGrow: 1 }}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={() => loadPapers(filter)} />}
    >
      <TextInput
        accessibilityLabel="Filter PYQ papers"
        value={filter}
        onChangeText={setFilter}
        placeholder="Filter by year (e.g. 2024), code, or exam"
        placeholderTextColor={colors.secondary}
        style={{
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: radius.md,
          padding: 12,
          backgroundColor: colors.surface,
          color: colors.text,
          fontSize: 12,
        }}
      />

      {loading && papers.length === 0 ? (
        <LoadingState message="Loading PYQ library..." />
      ) : error && papers.length === 0 ? (
        <ErrorState title="PYQ Library Unavailable" message={error} onRetry={() => loadPapers(filter)} />
      ) : papers.length === 0 ? (
        <EmptyState
          title="No papers found"
          description="No previous year question papers matched your filter."
          actionLabel="Clear Filter"
          onAction={() => setFilter('')}
        />
      ) : (
        papers.map((paper) => {
          const title = language === 'ml' ? (paper.title_ml || paper.title_en) : paper.title_en;
          return (
            <Card key={paper.id}>
              <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>{title}</Text>
              <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 4 }}>
                {paper.year} • {paper.total_questions} Qs • {paper.answer_key_status.toUpperCase()} key
                {paper.paper_code ? ` • ${paper.paper_code}` : ''}
              </Text>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push({ pathname: '/E10', params: { paperId: paper.id } } as Href)}
                  style={{
                    flex: 1,
                    backgroundColor: colors.saffron,
                    borderRadius: radius.md,
                    alignItems: 'center',
                    paddingVertical: 10,
                  }}
                >
                  <Text style={{ color: colors.onPrimary, fontSize: 11, fontWeight: '800' }}>Practice</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push({ pathname: '/E10', params: { paperId: paper.id } } as Href)}
                  style={{
                    flex: 1,
                    borderWidth: 1,
                    borderColor: colors.primary,
                    borderRadius: radius.md,
                    alignItems: 'center',
                    paddingVertical: 10,
                  }}
                >
                  <Text style={{ color: colors.primary, fontSize: 11, fontWeight: '800' }}>Open Paper</Text>
                </Pressable>
              </View>
            </Card>
          );
        })
      )}
    </ScrollView>
  );
}
