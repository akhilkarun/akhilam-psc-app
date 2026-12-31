import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Linking,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FolderOpen, Pin, Search, Send, Users } from 'lucide-react-native';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { AppHeader, Card } from '../../components/ui/AppPrimitives';
import { reverbClient } from '../../services/reverbClient';
import { useNotificationStore } from '../../stores/notificationStore';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { isPdfAttachment, openPdfInApp } from '../pdf/pdfViewerNavigation';
import { type CommunityMessageItem, communityApiService } from './services/communityApiService';

const QUICK_REACTIONS = ['👍', '❤️', '🔥', '👏'] as const;

export function GroupChatRoomScreen({ communityId }: { communityId: string }) {
  const router = useRouter();
  const { dark, colors, spacing } = useAppTheme();

  const [messages, setMessages] = useState<CommunityMessageItem[]>([]);
  const [pinned, setPinned] = useState<CommunityMessageItem | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [oldestCursor, setOldestCursor] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [draft, setDraft] = useState('');
  const [replyTo, setReplyTo] = useState<CommunityMessageItem | null>(null);
  const [editingMsg, setEditingMsg] = useState<CommunityMessageItem | null>(null);
  const [sending, setSending] = useState(false);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<CommunityMessageItem[]>([]);

  const [mediaOpen, setMediaOpen] = useState(false);
  const [mediaTab, setMediaTab] = useState<'images' | 'pdfs' | 'documents'>('images');
  const [mediaItems, setMediaItems] = useState<Array<{ id: string; original_name: string; url: string; author_name?: string }>>([]);

  const [selectedMsg, setSelectedMsg] = useState<CommunityMessageItem | null>(null);
  const sendingRef = useRef(false);
  const latestCursorRef = useRef<number | undefined>(undefined);
  const realtimeConnected = useNotificationStore((s) => s.realtimeConnected);

  useEffect(() => {
    latestCursorRef.current = messages[0]?.cursor_id;
  }, [messages]);

  const loadInitial = useCallback(async () => {
    if (!communityId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await communityApiService.fetchMessages(communityId);
      setMessages(res.messages);
      setPinned(res.pinned);
      setHasMore(res.hasMore);
      setOldestCursor(res.oldestCursor ?? null);
      communityApiService.markRead(communityId).catch(() => undefined);
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load group chat.');
    } finally {
      setLoading(false);
    }
  }, [communityId]);

  useEffect(() => {
    loadInitial().catch(() => undefined);
  }, [loadInitial]);

  // Laravel Reverb real-time subscription with polling fallback when disconnected
  useEffect(() => {
    if (!communityId) return undefined;

    const unsubscribe = reverbClient.subscribe(`private-community.${communityId}`, (event, data) => {
      const payload = (data.payload ?? {}) as CommunityMessageItem & { id?: string };
      if (event === 'community.message_created' && payload?.id) {
        setMessages((prev) => (prev.some((m) => m.id === payload.id) ? prev : [payload, ...prev]));
        communityApiService.markRead(communityId).catch(() => undefined);
      } else if (event === 'community.message_edited' && payload?.id) {
        setMessages((prev) => prev.map((m) => (m.id === payload.id ? { ...m, ...payload } : m)));
      } else if (event === 'community.message_deleted' && payload?.id) {
        setMessages((prev) => prev.filter((m) => m.id !== payload.id));
      }
    });

    const timer = setInterval(() => {
      if (realtimeConnected) return;
      const newest = latestCursorRef.current;
      communityApiService
        .fetchMessages(communityId, newest ? { after: newest } : undefined)
        .then((res) => {
          if (res.messages.length > 0 && newest) {
            setMessages((prev) => {
              const existingIds = new Set(prev.map((m) => m.id));
              const fresh = res.messages.filter((m) => !existingIds.has(m.id));
              return fresh.length > 0 ? [...fresh, ...prev] : prev;
            });
            communityApiService.markRead(communityId).catch(() => undefined);
          }
          setPinned(res.pinned);
        })
        .catch(() => undefined);
    }, 5000);

    return () => {
      unsubscribe();
      clearInterval(timer);
    };
  }, [communityId, realtimeConnected]);

  const loadOlder = async () => {
    if (!hasMore || !oldestCursor) return;
    try {
      const res = await communityApiService.fetchMessages(communityId, { before: oldestCursor });
      setMessages((prev) => [...prev, ...res.messages]);
      setHasMore(res.hasMore);
      setOldestCursor(res.oldestCursor ?? null);
    } catch {
      // Ignore transient pagination error
    }
  };

  const handleSend = async () => {
    const clean = draft.trim();
    if (!clean || sendingRef.current || sending) return;
    sendingRef.current = true;
    setSending(true);
    try {
      if (editingMsg) {
        const updated = await communityApiService.editMessage(editingMsg.id, clean);
        setMessages((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
        setEditingMsg(null);
      } else {
        const created = await communityApiService.sendMessage(communityId, {
          body: clean,
          reply_to_id: replyTo?.id,
        });
        setMessages((prev) => [created, ...prev]);
        setReplyTo(null);
      }
      setDraft('');
    } catch (err) {
      Alert.alert('Message Failed', (err as ApiError).message || 'Could not send message.');
    } finally {
      setSending(false);
      sendingRef.current = false;
    }
  };

  const handleSearch = async (text: string) => {
    setSearchQuery(text);
    if (!text.trim()) {
      setSearchResults([]);
      return;
    }
    try {
      setSearchResults(await communityApiService.searchMessages(communityId, text.trim()));
    } catch {
      // ignore
    }
  };

  const openMedia = async (tab: 'images' | 'pdfs' | 'documents') => {
    setMediaTab(tab);
    setMediaOpen(true);
    try {
      setMediaItems(await communityApiService.fetchMedia(communityId, tab));
    } catch {
      setMediaItems([]);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }} edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="Group Chat Room"
        subtitle="Study Group • No DMs"
        showBack
        right={
          <View style={{ flexDirection: 'row', gap: 6 }}>
            <Pressable onPress={() => setSearchOpen(true)} style={[styles.toolIcon, { borderColor: colors.border }]}>
              <Search size={16} color={colors.text} />
            </Pressable>
            <Pressable onPress={() => void openMedia('images')} style={[styles.toolIcon, { borderColor: colors.border }]}>
              <FolderOpen size={16} color={colors.text} />
            </Pressable>
            <Pressable
              onPress={() => router.push(`/community/${communityId}/members` as Href)}
              style={[styles.toolIcon, { borderColor: colors.border }]}
            >
              <Users size={16} color={colors.text} />
            </Pressable>
          </View>
        }
      />

      {pinned ? (
        <View style={[styles.pinnedBar, { backgroundColor: dark ? colors.infoBg : '#EEF4FF', borderBottomColor: colors.border }]}>
          <Pin size={13} color={colors.primary} />
          <Text numberOfLines={1} style={{ color: colors.primary, fontSize: 11, fontWeight: '700', flex: 1 }}>
            {pinned.body}
          </Text>
        </View>
      ) : null}

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {loading && messages.length === 0 ? (
          <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
            <LoadingState message="Loading messages..." />
          </View>
        ) : error && messages.length === 0 ? (
          <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
            <ErrorState title="Chat Unavailable" message={error} onRetry={loadInitial} />
          </View>
        ) : (
          <FlatList
            data={messages}
            inverted
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ padding: spacing.md, gap: 10, flexGrow: 1 }}
            onEndReached={loadOlder}
            onEndReachedThreshold={0.4}
            ListEmptyComponent={<EmptyState title="No messages yet" description="Start the group study conversation!" />}
            renderItem={({ item }) => (
              <Pressable
                onLongPress={() => setSelectedMsg(item)}
                style={[
                  styles.bubble,
                  {
                    alignSelf: item.is_mine ? 'flex-end' : 'flex-start',
                    backgroundColor: item.is_mine ? colors.primary : colors.surface,
                    borderColor: colors.border,
                    borderWidth: item.is_mine ? 0 : 1,
                  },
                ]}
              >
                {!item.is_mine && item.author ? (
                  <Text style={{ color: colors.cobalt, fontSize: 10, fontWeight: '800', marginBottom: 2 }}>
                    {item.author.name}
                  </Text>
                ) : null}
                {item.reply_to ? (
                  <View style={styles.replyPreview}>
                    <Text numberOfLines={1} style={{ color: item.is_mine ? '#DBEAFE' : colors.secondary, fontSize: 10 }}>
                      Replying to {item.reply_to.author_name}: {item.reply_to.body}
                    </Text>
                  </View>
                ) : null}
                {item.body ? (
                  <Text style={{ color: item.is_mine ? '#FFFFFF' : colors.text, fontSize: 13, lineHeight: 19 }}>
                    {item.body}
                  </Text>
                ) : null}
                {item.attachments.map((att) => (
                  <Pressable
                    key={att.id}
                    onPress={() => {
                      if (isPdfAttachment(att.original_name, att.mime, att.url)) {
                        openPdfInApp(router, {
                          url: att.url,
                          title: att.original_name,
                          fileId: att.id,
                          mimeType: att.mime,
                        });
                      } else {
                        void Linking.openURL(att.url).catch(() => undefined);
                      }
                    }}
                  >
                    <Text style={{ color: item.is_mine ? '#FCD34D' : colors.cobalt, fontSize: 11, fontWeight: '700', marginTop: 4 }}>
                      📎 {att.original_name}
                    </Text>
                  </Pressable>
                ))}
                {item.reactions.length > 0 ? (
                  <View style={{ flexDirection: 'row', gap: 6, marginTop: 4 }}>
                    {item.reactions.map((r) => (
                      <Text key={r.emoji} style={{ fontSize: 11, color: item.is_mine ? '#FFFFFF' : colors.text }}>
                        {r.emoji} {r.count}
                      </Text>
                    ))}
                  </View>
                ) : null}
              </Pressable>
            )}
          />
        )}

        {(replyTo || editingMsg) ? (
          <View style={[styles.contextBar, { backgroundColor: colors.slate100, borderTopColor: colors.border }]}>
            <Text numberOfLines={1} style={{ color: colors.text, fontSize: 11, flex: 1 }}>
              {editingMsg ? `Editing: ${editingMsg.body}` : `Replying to ${replyTo?.author?.name}`}
            </Text>
            <Pressable onPress={() => { setReplyTo(null); setEditingMsg(null); setDraft(''); }}>
              <Text style={{ color: colors.crimson, fontSize: 11, fontWeight: '800' }}>Cancel</Text>
            </Pressable>
          </View>
        ) : null}

        <View style={[styles.composer, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Message group..."
            placeholderTextColor={colors.secondary}
            style={[styles.input, { backgroundColor: colors.canvas, borderColor: colors.border, color: colors.text }]}
          />
          <Pressable disabled={sending} onPress={() => void handleSend()} style={[styles.sendBtn, { backgroundColor: colors.primary }]}>
            <Send size={16} color="#FFFFFF" />
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      {/* Long-press action sheet */}
      <Modal transparent visible={selectedMsg !== null} animationType="fade" onRequestClose={() => setSelectedMsg(null)}>
        <Pressable onPress={() => setSelectedMsg(null)} style={styles.modalOverlay}>
          <Pressable onPress={() => undefined} style={[styles.modalCard, { backgroundColor: colors.surface }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
              {QUICK_REACTIONS.map((emoji) => (
                <Pressable
                  key={emoji}
                  onPress={() => {
                    if (selectedMsg) {
                      communityApiService.addReaction(selectedMsg.id, emoji).then(() => loadInitial()).catch(() => undefined);
                    }
                    setSelectedMsg(null);
                  }}
                >
                  <Text style={{ fontSize: 24 }}>{emoji}</Text>
                </Pressable>
              ))}
            </View>
            <Pressable
              onPress={() => {
                setReplyTo(selectedMsg);
                setSelectedMsg(null);
              }}
              style={styles.sheetAction}
            >
              <Text style={{ color: colors.text, fontWeight: '700' }}>Reply</Text>
            </Pressable>
            {selectedMsg?.is_mine ? (
              <Pressable
                onPress={() => {
                  setEditingMsg(selectedMsg);
                  setDraft(selectedMsg.body ?? '');
                  setSelectedMsg(null);
                }}
                style={styles.sheetAction}
              >
                <Text style={{ color: colors.primary, fontWeight: '700' }}>Edit Message</Text>
              </Pressable>
            ) : null}
            {selectedMsg?.is_mine ? (
              <Pressable
                onPress={() => {
                  const id = selectedMsg.id;
                  setSelectedMsg(null);
                  communityApiService
                    .deleteMessage(id)
                    .then(() => loadInitial())
                    .catch((err) => Alert.alert('Error', (err as ApiError).message || 'Could not delete message.'));
                }}
                style={styles.sheetAction}
              >
                <Text style={{ color: colors.crimson, fontWeight: '700' }}>Delete Message</Text>
              </Pressable>
            ) : null}
            {selectedMsg ? (
              <Pressable
                onPress={() => {
                  const id = selectedMsg.id;
                  const nextPinned = !selectedMsg.is_pinned;
                  setSelectedMsg(null);
                  communityApiService
                    .pinMessage(id, nextPinned)
                    .then(() => loadInitial())
                    .catch((err) => Alert.alert('Pin Failed', (err as ApiError).message || 'Only group moderators can pin messages.'));
                }}
                style={styles.sheetAction}
              >
                <Text style={{ color: colors.text, fontWeight: '700' }}>
                  {selectedMsg.is_pinned ? 'Unpin Message' : 'Pin Message'}
                </Text>
              </Pressable>
            ) : null}
            <Pressable
              onPress={() => {
                if (selectedMsg) {
                  communityApiService
                    .submitReport({ community_id: communityId, reportable_type: 'message', reportable_id: selectedMsg.id, reason: 'Inappropriate content' })
                    .then(() => Alert.alert('Reported', 'Moderators have received your report.'))
                    .catch((err) => Alert.alert('Error', (err as ApiError).message || 'Could not submit report.'));
                }
                setSelectedMsg(null);
              }}
              style={styles.sheetAction}
            >
              <Text style={{ color: colors.crimson, fontWeight: '700' }}>Report Message</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Search Modal (MOB-110) */}
      <Modal transparent visible={searchOpen} animationType="slide" onRequestClose={() => setSearchOpen(false)}>
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }}>
          <AppHeader title="Search Messages" showBack onBack={() => setSearchOpen(false)} />
          <View style={{ padding: spacing.md, gap: 10, flex: 1 }}>
            <TextInput
              value={searchQuery}
              onChangeText={(t) => void handleSearch(t)}
              placeholder="Search in this group..."
              placeholderTextColor={colors.secondary}
              style={[styles.input, { borderColor: colors.border, backgroundColor: colors.surface, color: colors.text }]}
            />
            <FlatList
              data={searchResults}
              keyExtractor={(i) => i.id}
              contentContainerStyle={{ gap: 8 }}
              ListEmptyComponent={<EmptyState title="No matches" description="Type a keyword to search messages." />}
              renderItem={({ item }) => (
                <Card style={{ gap: 2 }}>
                  <Text style={{ color: colors.primary, fontSize: 10, fontWeight: '800' }}>{item.author?.name ?? 'Member'}</Text>
                  <Text style={{ color: colors.text, fontSize: 12 }}>{item.body}</Text>
                </Card>
              )}
            />
          </View>
        </SafeAreaView>
      </Modal>

      {/* Media & Attachments Modal (MOB-109) */}
      <Modal transparent visible={mediaOpen} animationType="slide" onRequestClose={() => setMediaOpen(false)}>
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }}>
          <AppHeader title="Media & Attachments" showBack onBack={() => setMediaOpen(false)} />
          <View style={{ padding: spacing.md, gap: 10, flex: 1 }}>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {(['images', 'pdfs', 'documents'] as const).map((tab) => (
                <Pressable
                  key={tab}
                  onPress={() => void openMedia(tab)}
                  style={[styles.mediaTab, { backgroundColor: mediaTab === tab ? colors.primary : colors.surface, borderColor: colors.border }]}
                >
                  <Text style={{ color: mediaTab === tab ? '#FFFFFF' : colors.text, fontSize: 11, fontWeight: '700' }}>
                    {tab.toUpperCase()}
                  </Text>
                </Pressable>
              ))}
            </View>
            <FlatList
              data={mediaItems}
              keyExtractor={(i) => i.id}
              contentContainerStyle={{ gap: 8 }}
              ListEmptyComponent={<EmptyState title="No media" description="Shared files in this group appear here." />}
              renderItem={({ item }) => (
                <Pressable
                  onPress={() => {
                    if (mediaTab === 'pdfs' || isPdfAttachment(item.original_name, null, item.url)) {
                      setMediaOpen(false);
                      openPdfInApp(router, {
                        url: item.url,
                        title: item.original_name,
                        fileId: item.id,
                      });
                    } else {
                      void Linking.openURL(item.url).catch(() => undefined);
                    }
                  }}
                >
                  <Card style={{ gap: 2 }}>
                    <Text style={{ color: colors.text, fontSize: 13, fontWeight: '700' }}>{item.original_name}</Text>
                    <Text style={{ color: colors.secondary, fontSize: 11 }}>Shared by {item.author_name ?? 'Member'}</Text>
                  </Card>
                </Pressable>
              )}
            />
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  toolIcon: { width: 34, height: 34, borderRadius: 10, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  pinnedBar: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderBottomWidth: 1 },
  bubble: { maxWidth: '82%', borderRadius: 16, paddingHorizontal: 12, paddingVertical: 9 },
  replyPreview: { borderLeftWidth: 2, borderLeftColor: '#93C5FD', paddingLeft: 6, marginBottom: 4 },
  contextBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8, borderTopWidth: 1, gap: 10 },
  composer: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderTopWidth: 1 },
  input: { flex: 1, height: 42, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, fontSize: 13 },
  sendBtn: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(15,23,42,0.55)', justifyContent: 'center', padding: 24 },
  modalCard: { borderRadius: 18, padding: 18, gap: 12 },
  sheetAction: { paddingVertical: 8 },
  mediaTab: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 10, borderWidth: 1 },
});
