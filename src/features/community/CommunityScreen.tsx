import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { AppHeader, Card, LanguageToggle } from '../../components/ui/AppPrimitives';
import { useTranslation } from '../../i18n';
import { AppShell } from '../../layouts/AppShell';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { communityApiService, type CommunityThreadItem } from './services/communityApiService';

export function CommunityScreen() {
  const router = useRouter();
  const { dark, colors, radius, spacing } = useAppTheme();
  const { t } = useTranslation();

  const [threads, setThreads] = useState<CommunityThreadItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [posting, setPosting] = useState(false);
  const [postError, setPostError] = useState<string | null>(null);
  const postingRef = useRef(false);

  const loadThreads = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const list = await communityApiService.fetchThreads();
      setThreads(list);
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load community threads.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadThreads().catch(() => undefined);
  }, [loadThreads]);

  const handlePost = async () => {
    const trimmed = draft.trim();
    if (!trimmed || postingRef.current || posting) return;

    postingRef.current = true;
    setPosting(true);
    setPostError(null);
    try {
      const created = await communityApiService.createThread({
        title: trimmed.slice(0, 120),
        body: trimmed,
      });
      setThreads((prev) => [created, ...prev]);
      setDraft('');
    } catch (err) {
      setPostError((err as ApiError).message || 'Unable to post your question.');
    } finally {
      setPosting(false);
      postingRef.current = false;
    }
  };

  const header = (
    <AppHeader
      title={t('dashboard.communityPageTitle')}
      subtitle={t('dashboard.communityTitle')}
      onBack={() => router.back()}
      right={<LanguageToggle />}
    />
  );

  return (
    <AppShell currentScreen="C1" header={header}>
      <ScrollView
        contentContainerStyle={{ padding: spacing.md, gap: 12, paddingBottom: 28, flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadThreads(true)} />}
      >
        <Card style={{ backgroundColor: '#1B439B', borderWidth: 0 }}>
          <Text style={{ color: '#FFFFFF', fontSize: 15, fontWeight: '800' }}>
            {t('dashboard.communityTitle')}
          </Text>
          <Text style={{ color: '#DBEAFE', fontSize: 12, marginTop: 4, lineHeight: 18 }}>
            {t('dashboard.communityPageSubtitle')}
          </Text>
        </Card>

        <View
          style={[
            styles.composer,
            {
              backgroundColor: colors.surface,
              borderColor: dark ? colors.border : '#DCE3EF',
              borderRadius: radius.md,
            },
          ]}
        >
          <TextInput
            accessibilityLabel={t('dashboard.askDoubtPlaceholder')}
            value={draft}
            onChangeText={(text) => {
              setDraft(text);
              if (postError) setPostError(null);
            }}
            placeholder={t('dashboard.askDoubtPlaceholder')}
            placeholderTextColor={colors.secondary}
            style={{ flex: 1, color: colors.text, fontSize: 13 }}
          />
          <Pressable
            accessibilityRole="button"
            disabled={!draft.trim() || posting}
            onPress={handlePost}
            style={[styles.postBtn, { opacity: !draft.trim() || posting ? 0.5 : 1 }]}
          >
            <Text style={styles.postBtnText}>{posting ? '...' : 'Post'}</Text>
          </Pressable>
        </View>

        {postError ? (
          <Text style={{ color: colors.crimson, fontSize: 12, fontWeight: '700' }}>{postError}</Text>
        ) : null}

        {loading && threads.length === 0 ? (
          <LoadingState message="Loading discussions..." />
        ) : error && threads.length === 0 ? (
          <ErrorState title="Community Unavailable" message={error} onRetry={() => loadThreads()} />
        ) : threads.length === 0 ? (
          <EmptyState
            title="No discussions yet"
            description="Be the first to ask a PSC preparation question."
          />
        ) : (
          threads.map((thread) => (
            <Card key={thread.id} style={{ gap: 6 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ color: colors.primary, fontSize: 11, fontWeight: '800' }}>
                  {thread.author?.name ?? 'Student'}
                </Text>
                <Text style={{ color: colors.secondary, fontSize: 10 }}>
                  {thread.created_at?.slice(0, 10) ?? ''}
                </Text>
              </View>
              <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>
                {thread.title}
              </Text>
              {thread.body && thread.body !== thread.title ? (
                <Text style={{ color: colors.secondary, fontSize: 12 }}>{thread.body}</Text>
              ) : null}
              <Text style={{ color: colors.cobalt, fontSize: 11, fontWeight: '700' }}>
                {thread.replies_count} replies
              </Text>
            </Card>
          ))
        )}
      </ScrollView>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  postBtn: {
    backgroundColor: '#1B439B',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  postBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
});
