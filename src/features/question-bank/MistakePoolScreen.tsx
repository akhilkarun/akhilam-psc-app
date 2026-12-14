import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { AppHeader, Card, LanguageToggle, PrimaryButton } from '../../components/ui/AppPrimitives';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { type MistakePoolResponse, workspaceApiService } from '../notes/services/workspaceApiService';

export function MistakePoolScreen() {
  const router = useRouter();
  const { colors, spacing } = useAppTheme();
  const { language } = useTranslation();

  const [filter, setFilter] = useState<'all' | 'incorrect' | 'difficult'>('all');
  const [pool, setPool] = useState<MistakePoolResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await workspaceApiService.fetchMistakePool(filter);
      setPool(data);
    } catch (err) {
      setError((err as ApiError).message ?? 'Unable to load mistake pool.');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }} edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="Mistake & Difficult Pool"
        subtitle={language === 'ml' ? 'തെറ്റിയ & കഠിന ചോദ്യങ്ങൾ' : 'Targeted Revision Pool'}
        showBack
        right={<LanguageToggle />}
      />

      <ScrollView
        contentContainerStyle={{ padding: spacing.md, gap: 12, flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void load()} />}
      >
        <View style={styles.tabRow}>
          {[
            { key: 'all' as const, label: `All (${pool?.counts.total ?? 0})` },
            { key: 'incorrect' as const, label: `Incorrect (${pool?.counts.incorrect ?? 0})` },
            { key: 'difficult' as const, label: `Difficult (${pool?.counts.difficult ?? 0})` },
          ].map((tab) => {
            const active = filter === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setFilter(tab.key)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.crimson : colors.surface,
                    borderColor: active ? colors.crimson : colors.border,
                  },
                ]}
              >
                <Text style={{ color: active ? '#FFFFFF' : colors.text, fontSize: 11, fontWeight: '700' }}>
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <PrimaryButton
          label="Start Mistake-Elimination Drill"
          onPress={() => router.push('/topic-quiz' as Href)}
        />

        {loading && !pool ? (
          <LoadingState message="Loading mistake & difficult pool..." />
        ) : error && !pool ? (
          <ErrorState title="Unable to load pool" message={error} onRetry={() => void load()} />
        ) : !pool || pool.items.length === 0 ? (
          <EmptyState
            title="No mistakes or difficult questions"
            description="Questions you answer incorrectly or mark difficult will appear here for revision."
            actionLabel="Practice Questions"
            onAction={() => router.push('/F1' as Href)}
          />
        ) : (
          pool.items.map((item) => {
            const body =
              item.translations[language]?.body ||
              item.translations.en?.body ||
              item.translations.ml?.body ||
              'Question';
            const subjectName = item.subject
              ? language === 'ml'
                ? item.subject.name_ml || item.subject.name_en
                : item.subject.name_en
              : 'PSC Question';

            return (
              <Pressable
                key={item.id}
                onPress={() =>
                  router.push(
                    item.topic
                      ? ({ pathname: '/F5', params: { topicId: item.topic.id, topicName: subjectName } } as Href)
                      : ('/E10' as Href),
                  )
                }
              >
                <Card style={{ gap: 6 }}>
                  <Text style={{ color: colors.crimson, fontSize: 10, fontWeight: '800' }}>
                    {item.source === 'incorrect'
                      ? `Missed ${item.missed_count}x • ${subjectName}`
                      : `Marked Difficult • ${subjectName}`}
                  </Text>
                  <Text style={{ color: colors.text, fontSize: 12, fontWeight: '600', lineHeight: 18 }}>
                    {body}
                  </Text>
                </Card>
              </Pressable>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tabRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
});
