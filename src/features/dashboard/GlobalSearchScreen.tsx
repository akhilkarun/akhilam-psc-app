import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { Card } from '../../components/ui/AppPrimitives';
import { screenHref } from '../../config/routes';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { dashboardApiService, type SearchResultItem } from './services/dashboardApiService';

export function GlobalSearchScreen() {
  const router = useRouter();
  const { colors, radius, spacing } = useAppTheme();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runSearch = useCallback(async (q: string) => {
    const trimmed = q.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const items = await dashboardApiService.searchGlobal(trimmed);
      setResults(items);
    } catch (err) {
      setError((err as ApiError).message || 'Search failed. Please retry.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      runSearch(query).catch(() => undefined);
    }, 350);
    return () => clearTimeout(timer);
  }, [query, runSearch]);

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10, flexGrow: 1 }}>
      <View
        style={{
          borderWidth: 2,
          borderColor: colors.cobalt,
          borderRadius: radius.md,
          backgroundColor: colors.surface,
          padding: 10,
        }}
      >
        <TextInput
          accessibilityLabel="Global search"
          value={query}
          onChangeText={setQuery}
          placeholder="Search PYQs, syllabus, notifications..."
          placeholderTextColor={colors.secondary}
          returnKeyType="search"
          onSubmitEditing={() => runSearch(query)}
          style={{ color: colors.text, fontSize: 12 }}
        />
      </View>

      {query.trim().length < 2 ? (
        <EmptyState
          title="Search Akhilam PSC"
          description="Type at least 2 characters to search examinations, questions, and study materials."
        />
      ) : loading ? (
        <LoadingState message="Searching..." />
      ) : error ? (
        <ErrorState title="Search Error" message={error} onRetry={() => runSearch(query)} />
      ) : results.length === 0 ? (
        <EmptyState
          title="No matching results"
          description="No examinations, questions, or materials matched your query."
          actionLabel="Clear Search"
          onAction={() => setQuery('')}
        />
      ) : (
        results.map((entry) => (
          <Pressable
            key={`${entry.type}-${entry.id}`}
            accessibilityRole="button"
            onPress={() => router.push((entry.route as Href) ?? screenHref('F5'))}
          >
            <Card>
              <Text
                style={{
                  color: entry.type === 'QUESTION' ? colors.cobalt : colors.saffron,
                  fontSize: 9,
                  fontWeight: '900',
                }}
              >
                {entry.type}
              </Text>
              <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800', marginTop: 5 }}>
                {entry.title}
              </Text>
              {entry.subtitle ? (
                <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 3 }}>
                  {entry.subtitle}
                </Text>
              ) : null}
            </Card>
          </Pressable>
        ))
      )}
    </ScrollView>
  );
}
