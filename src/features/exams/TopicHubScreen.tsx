import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { AppHeader, Card, LanguageToggle } from '../../components/ui/AppPrimitives';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { catalogApiService, type TopicDetail } from './services/catalogApiService';

export function TopicHubScreen({ topicId }: { topicId: string }) {
  const router = useRouter();
  const { colors, spacing } = useAppTheme();
  const { language } = useTranslation();
  const [topic, setTopic] = useState<TopicDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!topicId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await catalogApiService.fetchTopicDetail(topicId);
      setTopic(data);
    } catch (err) {
      setError((err as ApiError).message ?? 'Unable to load topic details.');
    } finally {
      setLoading(false);
    }
  }, [topicId]);

  useEffect(() => {
    void load();
  }, [load]);

  const title = topic
    ? language === 'ml'
      ? topic.name_ml || topic.name_en
      : topic.name_en
    : 'Topic Study Hub';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }} edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="Topic Study Hub"
        subtitle={title}
        onBack={() => router.back()}
        right={<LanguageToggle />}
      />

      {loading && !topic ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <LoadingState message="Loading topic hub..." />
        </View>
      ) : error && !topic ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <ErrorState title="Unable to load topic" message={error} onRetry={() => void load()} />
        </View>
      ) : !topic ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <EmptyState title="Topic not found" description="This topic is unavailable." actionLabel="Back" onAction={() => router.back()} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: spacing.md, gap: 12, flexGrow: 1 }}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void load()} />}
        >
          <Card style={{ gap: 6 }}>
            <Text style={{ color: colors.cobalt, fontSize: 11, fontWeight: '800' }}>
              SYLLABUS TOPIC • {topic.mastery.pct}% MASTERED
            </Text>
            <Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>{title}</Text>
            {topic.name_ml && language === 'en' ? (
              <Text style={{ color: colors.secondary, fontSize: 12 }}>{topic.name_ml}</Text>
            ) : null}
          </Card>

          <View style={{ gap: 10 }}>
            <Pressable
              style={[styles.hubRow, { backgroundColor: colors.surface, borderColor: colors.border }]}
              onPress={() => router.push({ pathname: '/J1', params: { topicId: topic.id } } as Href)}
            >
              <Text style={{ color: colors.text, fontSize: 13, fontWeight: '700' }}>
                Read Bilingual Study Notes ({topic.counts.notes})
              </Text>
              <Text style={{ color: colors.primary, fontWeight: '800' }}>→</Text>
            </Pressable>

            <Pressable
              style={[styles.hubRow, { backgroundColor: colors.surface, borderColor: colors.border }]}
              onPress={() => router.push('/classes/audiobooks' as Href)}
            >
              <Text style={{ color: colors.text, fontSize: 13, fontWeight: '700' }}>
                Listen Audio Summary ({topic.counts.audio_tracks})
              </Text>
              <Text style={{ color: colors.primary, fontWeight: '800' }}>→</Text>
            </Pressable>

            <Pressable
              style={[styles.hubRow, { backgroundColor: colors.surface, borderColor: colors.border }]}
              onPress={() =>
                router.push({
                  pathname: '/F5',
                  params: { topicId: topic.id, topicName: title },
                } as Href)
              }
            >
              <Text style={{ color: colors.text, fontSize: 13, fontWeight: '700' }}>
                Practice {topic.counts.questions} Topic Questions
              </Text>
              <Text style={{ color: colors.primary, fontWeight: '800' }}>→</Text>
            </Pressable>

            <Pressable
              style={[styles.hubRow, { backgroundColor: colors.saffron, borderColor: colors.saffron }]}
              onPress={() =>
                router.push({
                  pathname: '/topic-quiz',
                  params: { topicId: topic.id, topicName: title },
                } as Href)
              }
            >
              <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '800' }}>
                Start 10-Question Topic Drill
              </Text>
              <Text style={{ color: '#FFFFFF', fontWeight: '800' }}>→</Text>
            </Pressable>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  hubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 15,
  },
});
