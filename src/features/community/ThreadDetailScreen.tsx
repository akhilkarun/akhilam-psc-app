import { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Bookmark, CheckCircle2, Flag, ShieldCheck, ThumbsUp, Trash2 } from 'lucide-react-native';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { AppHeader, Card, PrimaryButton } from '../../components/ui/AppPrimitives';
import { AppShell } from '../../layouts/AppShell';
import { useAuthStore } from '../../stores/authStore';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import {
  type CommunityReplyItem,
  type CommunityThreadItem,
  communityApiService,
} from './services/communityApiService';

export function ThreadDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors, spacing } = useAppTheme();
  const currentUserId = useAuthStore((s) => s.user?.id);

  const [thread, setThread] = useState<CommunityThreadItem | null>(null);
  const [replies, setReplies] = useState<CommunityReplyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [answerText, setAnswerText] = useState('');
  const [posting, setPosting] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const [detail, answerList] = await Promise.all([
        communityApiService.fetchThreadDetail(id),
        communityApiService.fetchThreadReplies(id),
      ]);
      setThread(detail);
      setReplies(answerList);
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load thread.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load().catch(() => undefined);
  }, [load]);

  const handlePostAnswer = async () => {
    if (!id || !answerText.trim() || posting) return;
    setPosting(true);
    try {
      await communityApiService.createThreadReply(id, answerText);
      setAnswerText('');
      await load();
    } catch (err) {
      setError((err as ApiError).message || 'Unable to post answer.');
    } finally {
      setPosting(false);
    }
  };

  const handleUpvote = async (replyId: string) => {
    try {
      const res = await communityApiService.toggleReplyUpvote(replyId);
      setReplies((prev) =>
        prev.map((r) => (r.id === replyId ? { ...r, upvoted: res.upvoted, upvote_count: res.upvote_count } : r)),
      );
    } catch (err) {
      Alert.alert('Unable to Upvote', (err as ApiError).message || 'Please try again.');
    }
  };

  const handleAccept = async (replyId: string) => {
    try {
      await communityApiService.acceptReply(replyId);
      await load();
    } catch (err) {
      Alert.alert('Unable to Accept', (err as ApiError).message || 'Please try again.');
    }
  };

  const handleDeleteThread = () => {
    if (!id) return;
    Alert.alert('Delete Discussion', 'Are you sure you want to delete this doubt? This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            try {
              await communityApiService.deleteThread(id);
              router.back();
            } catch (err) {
              Alert.alert('Unable to Delete', (err as ApiError).message || 'Unable to delete thread.');
            }
          })();
        },
      },
    ]);
  };

  const header = <AppHeader title="Doubt Discussion" subtitle={thread?.examination?.short_code ?? 'Community'} showBack />;

  if (loading && !thread) {
    return (
      <AppShell currentScreen="C1" header={header}>
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <LoadingState message="Loading discussion..." />
        </View>
      </AppShell>
    );
  }

  if (error && !thread) {
    return (
      <AppShell currentScreen="C1" header={header}>
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <ErrorState title="Thread Unavailable" message={error} onRetry={load} />
        </View>
      </AppShell>
    );
  }

  const isOwner = Boolean(currentUserId && thread?.author?.id === currentUserId);

  return (
    <AppShell currentScreen="C1" header={header}>
      <ScrollView
        contentContainerStyle={{ padding: spacing.md, gap: 14, flexGrow: 1, paddingBottom: 32 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
      >
        {thread ? (
          <Card style={{ gap: 10 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: '#109CB0', fontSize: 11, fontWeight: '800' }}>
                {thread.author?.name ?? 'Aspirant'}
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <Pressable
                  onPress={() => {
                    if (!thread) return;
                    communityApiService
                      .saveThreadBookmark(thread.id)
                      .then(() => Alert.alert('Saved', 'Added to your revision bookmarks.'))
                      .catch((err) => Alert.alert('Error', (err as ApiError).message || 'Could not save bookmark.'));
                  }}
                  hitSlop={8}
                >
                  <Bookmark size={16} color={colors.primary} />
                </Pressable>
                <Pressable
                  onPress={() => {
                    if (!thread) return;
                    communityApiService
                      .submitReport({
                        reportable_type: 'post',
                        reportable_id: thread.id,
                        reason: 'Inappropriate or inaccurate content',
                      })
                      .then(() => Alert.alert('Reported', 'Moderators will review this discussion.'))
                      .catch((err) => Alert.alert('Error', (err as ApiError).message || 'Could not submit report.'));
                  }}
                  hitSlop={8}
                >
                  <Flag size={15} color={colors.secondary} />
                </Pressable>
                {isOwner ? (
                  <Pressable onPress={handleDeleteThread} hitSlop={8}>
                    <Trash2 size={16} color={colors.crimson} />
                  </Pressable>
                ) : null}
              </View>
            </View>
            <Text style={{ color: colors.text, fontSize: 17, fontWeight: '900' }}>{thread.title}</Text>
            <Text style={{ color: colors.text, fontSize: 13.5, lineHeight: 20 }}>{thread.body}</Text>
          </Card>
        ) : null}

        <Text style={{ color: colors.text, fontSize: 14.5, fontWeight: '900' }}>
          Answers ({replies.length})
        </Text>

        {replies.length === 0 ? (
          <EmptyState title="No answers yet" description="Share a helpful explanation below." />
        ) : (
          replies.map((r) => (
            <Card
              key={r.id}
              style={{
                gap: 8,
                borderColor: r.is_accepted ? colors.emerald : r.is_verified ? '#109CB0' : colors.border,
                borderWidth: r.is_accepted || r.is_verified ? 1.5 : 1,
              }}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ color: colors.text, fontSize: 12.5, fontWeight: '800' }}>
                  {r.author?.name ?? 'Aspirant'}
                </Text>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {r.is_accepted ? (
                    <View style={styles.badgeRow}>
                      <CheckCircle2 size={12} color={colors.emerald} />
                      <Text style={{ color: colors.emerald, fontSize: 10.5, fontWeight: '800' }}>Accepted</Text>
                    </View>
                  ) : null}
                  {r.is_verified ? (
                    <View style={styles.badgeRow}>
                      <ShieldCheck size={12} color="#109CB0" />
                      <Text style={{ color: '#109CB0', fontSize: 10.5, fontWeight: '800' }}>SME Verified</Text>
                    </View>
                  ) : null}
                </View>
              </View>

              <Text style={{ color: colors.text, fontSize: 13.5, lineHeight: 20 }}>{r.body}</Text>

              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Pressable onPress={() => handleUpvote(r.id)} style={styles.badgeRow}>
                  <ThumbsUp size={13} color={r.upvoted ? colors.primary : colors.secondary} />
                  <Text style={{ color: r.upvoted ? colors.primary : colors.secondary, fontSize: 12, fontWeight: '700' }}>
                    {r.upvote_count} Helpful
                  </Text>
                </Pressable>

                {isOwner && !r.is_accepted ? (
                  <Pressable onPress={() => handleAccept(r.id)}>
                    <Text style={{ color: colors.emerald, fontSize: 12, fontWeight: '800' }}>✓ Accept Answer</Text>
                  </Pressable>
                ) : null}
              </View>
            </Card>
          ))
        )}

        <Card style={{ gap: 10 }}>
          <Text style={{ color: colors.text, fontSize: 13.5, fontWeight: '800' }}>Write an Answer</Text>
          <TextInput
            value={answerText}
            onChangeText={setAnswerText}
            placeholder="Share a clear explanation..."
            placeholderTextColor={colors.secondary}
            multiline
            numberOfLines={3}
            style={[styles.input, { borderColor: colors.border, color: colors.text, backgroundColor: colors.canvas }]}
          />
          {error ? <Text style={{ color: colors.crimson, fontSize: 12.5, fontWeight: '700' }}>{error}</Text> : null}
          <PrimaryButton
            label={posting ? 'Submitting...' : 'Post Answer'}
            loading={posting}
            disabled={!answerText.trim() || posting}
            onPress={handlePostAnswer}
          />
        </Card>
      </ScrollView>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  input: { borderWidth: 1, borderRadius: 12, padding: 12, minHeight: 84, textAlignVertical: 'top', fontSize: 13 },
});
