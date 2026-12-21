import { useCallback, useEffect, useState } from 'react';
import { Alert, Modal, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { CheckCircle2, MessageSquare, Plus, Search, ThumbsUp } from 'lucide-react-native';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { AppHeader, Card, PrimaryButton } from '../../components/ui/AppPrimitives';
import { AppShell } from '../../layouts/AppShell';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { type CommunityThreadItem, communityApiService } from './services/communityApiService';

type FilterKind = 'all' | 'unanswered' | 'answered' | 'verified';

export function DoubtForumScreen() {
  const router = useRouter();
  const { colors, spacing } = useAppTheme();

  const [threads, setThreads] = useState<CommunityThreadItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterKind>('all');
  const [sort, setSort] = useState<'latest' | 'popular'>('latest');

  const [askOpen, setAskOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [askError, setAskError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const items = await communityApiService.fetchDoubts({
        q: search.trim() || undefined,
        filter,
        sort,
      });
      setThreads(items);
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load doubts.');
    } finally {
      setLoading(false);
    }
  }, [filter, search, sort]);

  useEffect(() => {
    const timer = setTimeout(() => {
      load().catch(() => undefined);
    }, 250);
    return () => clearTimeout(timer);
  }, [load]);

  const handleAsk = async () => {
    if (submitting) return;
    if (title.trim().length < 5 || body.trim().length < 10) {
      setAskError('Please enter a title (min 5 chars) and question details (min 10 chars).');
      return;
    }
    setSubmitting(true);
    setAskError(null);
    try {
      const created = await communityApiService.createThread({ title, body });
      setAskOpen(false);
      setTitle('');
      setBody('');
      await load();
      router.push(`/community/threads/${created.id}` as Href);
    } catch (err) {
      setAskError((err as ApiError).message || 'Unable to post doubt.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLike = async (threadId: string) => {
    try {
      const res = await communityApiService.toggleLike(threadId);
      setThreads((prev) =>
        prev.map((t) => (t.id === threadId ? { ...t, liked: res.liked, like_count: res.like_count } : t)),
      );
    } catch (err) {
      Alert.alert('Unable to Like', (err as ApiError).message || 'Please try again.');
    }
  };

  const header = (
    <AppHeader
      title="Doubt Forum"
      subtitle="Ask questions, verify concepts, and help peers"
      showBack
      right={
        <Pressable onPress={() => setAskOpen(true)} style={[styles.askBtn, { backgroundColor: colors.primary }]}>
          <Plus size={14} color="#FFFFFF" />
          <Text style={{ color: '#FFFFFF', fontSize: 11.5, fontWeight: '800' }}>Ask</Text>
        </Pressable>
      }
    />
  );

  return (
    <AppShell currentScreen="C1" header={header}>
      <ScrollView
        contentContainerStyle={{ padding: spacing.md, gap: 12, flexGrow: 1, paddingBottom: 28 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
      >
        <View style={[styles.searchRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Search size={16} color={colors.secondary} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            onSubmitEditing={() => load()}
            placeholder="Search doubts..."
            placeholderTextColor={colors.secondary}
            style={{ flex: 1, color: colors.text, fontSize: 13 }}
          />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={{ gap: 8 }}>
          {(['all', 'unanswered', 'answered', 'verified'] as const).map((f) => {
            const active = filter === f;
            return (
              <Pressable
                key={f}
                onPress={() => setFilter(f)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? '#17105F' : colors.surface,
                    borderColor: active ? '#17105F' : colors.border,
                  },
                ]}
              >
                <Text style={{ color: active ? '#FFFFFF' : colors.text, fontSize: 11.5, fontWeight: '700' }}>
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </Text>
              </Pressable>
            );
          })}
          <Pressable
            onPress={() => setSort((s) => (s === 'latest' ? 'popular' : 'latest'))}
            style={[styles.chip, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Text style={{ color: '#109CB0', fontSize: 11.5, fontWeight: '700' }}>
              Sort: {sort === 'latest' ? 'Latest' : 'Popular'}
            </Text>
          </Pressable>
        </ScrollView>

        {loading && threads.length === 0 ? (
          <LoadingState message="Loading doubts..." />
        ) : error && threads.length === 0 ? (
          <ErrorState title="Unable to load doubts" message={error} onRetry={load} />
        ) : threads.length === 0 ? (
          <EmptyState
            title="No doubts match"
            description="Try a different filter or ask a new question."
            actionLabel="Ask Doubt"
            onAction={() => setAskOpen(true)}
          />
        ) : (
          threads.map((item) => (
            <Pressable key={item.id} onPress={() => router.push(`/community/threads/${item.id}` as Href)}>
              <Card style={{ gap: 8 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={{ color: '#109CB0', fontSize: 10.5, fontWeight: '800' }}>
                    {item.examination?.short_code ?? 'PSC'} {item.subject ? `• ${item.subject.name_en}` : ''}
                  </Text>
                  {item.is_resolved ? (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <CheckCircle2 size={12} color={colors.emerald} />
                      <Text style={{ color: colors.emerald, fontSize: 10.5, fontWeight: '800' }}>Resolved</Text>
                    </View>
                  ) : null}
                </View>

                <Text style={{ color: colors.text, fontSize: 14.5, fontWeight: '800' }}>{item.title}</Text>
                <Text style={{ color: colors.secondary, fontSize: 12.5 }} numberOfLines={2}>
                  {item.body}
                </Text>

                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 }}>
                  <Text style={{ color: colors.secondary, fontSize: 11 }}>
                    by {item.author?.name ?? 'Aspirant'}
                  </Text>
                  <View style={{ flexDirection: 'row', gap: 14 }}>
                    <Pressable onPress={() => handleLike(item.id)} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <ThumbsUp size={13} color={item.liked ? colors.primary : colors.secondary} />
                      <Text style={{ color: item.liked ? colors.primary : colors.secondary, fontSize: 11.5, fontWeight: '700' }}>
                        {item.like_count ?? 0}
                      </Text>
                    </Pressable>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <MessageSquare size={13} color={colors.secondary} />
                      <Text style={{ color: colors.secondary, fontSize: 11.5, fontWeight: '700' }}>
                        {item.reply_count ?? 0}
                      </Text>
                    </View>
                  </View>
                </View>
              </Card>
            </Pressable>
          ))
        )}
      </ScrollView>

      <Modal transparent visible={askOpen} animationType="slide" onRequestClose={() => setAskOpen(false)}>
        <Pressable onPress={() => setAskOpen(false)} style={styles.modalOverlay}>
          <Pressable onPress={() => undefined} style={[styles.modalCard, { backgroundColor: colors.surface }]}>
            <Text style={{ color: colors.text, fontSize: 16, fontWeight: '900' }}>Ask a Doubt</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Short question title"
              placeholderTextColor={colors.secondary}
              style={[styles.input, { borderColor: colors.border, color: colors.text, backgroundColor: colors.canvas }]}
            />
            <TextInput
              value={body}
              onChangeText={setBody}
              placeholder="Describe your doubt in detail..."
              placeholderTextColor={colors.secondary}
              multiline
              numberOfLines={4}
              style={[styles.input, { minHeight: 100, textAlignVertical: 'top', borderColor: colors.border, color: colors.text, backgroundColor: colors.canvas }]}
            />
            {askError ? <Text style={{ color: colors.crimson, fontSize: 12 }}>{askError}</Text> : null}
            <PrimaryButton label={submitting ? 'Posting...' : 'Post Doubt'} loading={submitting} onPress={handleAsk} />
          </Pressable>
        </Pressable>
      </Modal>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  askBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6 },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, height: 44 },
  chip: { borderRadius: 99, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 6 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(15,23,42,0.55)', justifyContent: 'center', padding: 20 },
  modalCard: { borderRadius: 18, padding: 20, gap: 12 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13 },
});
