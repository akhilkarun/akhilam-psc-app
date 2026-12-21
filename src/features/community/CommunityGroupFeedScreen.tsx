import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { AppHeader, Card, LanguageToggle } from '../../components/ui/AppPrimitives';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { communityApiService, type CommunityThreadItem } from './services/communityApiService';

export function CommunityGroupFeedScreen({ groupId, groupName }: { groupId: string; groupName?: string }) {
  const router = useRouter();
  const { colors, spacing } = useAppTheme();
  const { language } = useTranslation();

  const [threads, setThreads] = useState<CommunityThreadItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await communityApiService.fetchThreads(1, groupId || undefined);
      setThreads(list);
    } catch (err) {
      setError((err as ApiError).message ?? 'Unable to load group feed.');
    } finally {
      setLoading(false);
    }
  }, [groupId]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }} edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title={groupName || 'Doubt Forum Feed'}
        subtitle={language === 'ml' ? 'സംശയ നിവാരണ ഫോറം' : 'Group Discussions & Mentor Answers'}
        showBack
        right={
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Pressable
              onPress={() => router.push('/community/compose-battle' as Href)}
              style={[styles.askBtn, { backgroundColor: colors.primary }]}
            >
              <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '800' }}>+ Ask Doubt</Text>
            </Pressable>
            <LanguageToggle />
          </View>
        }
      />

      {loading && threads.length === 0 ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <LoadingState message="Loading discussion threads..." />
        </View>
      ) : error && threads.length === 0 ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <ErrorState title="Feed Unavailable" message={error} onRetry={() => void load()} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: spacing.md, gap: 10, flexGrow: 1 }}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void load()} />}
        >
          {threads.length === 0 ? (
            <EmptyState
              title="No doubts posted yet"
              description="Be the first to ask a question in this study circle."
              actionLabel="+ Ask Doubt"
              onAction={() => router.push('/community/compose-battle' as Href)}
            />
          ) : (
            threads.map((thread) => (
              <Pressable key={thread.id} onPress={() => router.push(`/community/threads/${thread.id}` as Href)}>
                <Card style={{ gap: 6 }}>
                  <View style={styles.metaRow}>
                    <Text style={{ color: colors.secondary, fontSize: 10 }}>
                      Posted by {thread.author?.name ?? 'Aspirant'}
                    </Text>
                    <Text style={{ color: colors.secondary, fontSize: 10 }}>
                      {thread.replies_count ?? 0} replies
                    </Text>
                  </View>
                  <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>{thread.title}</Text>
                  <Text style={{ color: colors.secondary, fontSize: 12, lineHeight: 18 }}>{thread.body}</Text>
                </Card>
              </Pressable>
            ))
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  askBtn: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
