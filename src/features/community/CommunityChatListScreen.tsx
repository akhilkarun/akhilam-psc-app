import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BellOff, MessagesSquare } from 'lucide-react-native';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { AppHeader, Card, LanguageToggle } from '../../components/ui/AppPrimitives';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { type CommunityChatSummary, communityApiService } from './services/communityApiService';

export function CommunityChatListScreen() {
  const router = useRouter();
  const { colors, spacing } = useAppTheme();
  const { t } = useTranslation();
  const [chats, setChats] = useState<CommunityChatSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setChats(await communityApiService.fetchChats());
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load group chats.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load().catch(() => undefined);
  }, [load]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }} edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader title={t('community.chats')} subtitle="Group Conversations Only" showBack right={<LanguageToggle />} />
      {loading && chats.length === 0 ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <LoadingState message="Loading group chats..." />
        </View>
      ) : error && chats.length === 0 ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <ErrorState title="Unavailable" message={error} onRetry={load} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: spacing.md, gap: 10, flexGrow: 1 }}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
        >
          {chats.length === 0 ? (
            <EmptyState
              title="No active group chats"
              description="Join a study community to start chatting with peers."
              actionLabel={t('community.discover')}
              onAction={() => router.push('/community/discover' as Href)}
            />
          ) : (
            chats.map((chat) => (
              <Pressable key={chat.community_id} onPress={() => router.push(`/community/${chat.community_id}/chat` as Href)}>
                <Card style={styles.row}>
                  <View style={[styles.avatar, { backgroundColor: colors.infoBg }]}>
                    <MessagesSquare size={18} color={colors.primary} />
                  </View>
                  <View style={{ flex: 1, gap: 3 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Text numberOfLines={1} style={{ color: colors.text, fontSize: 13, fontWeight: '800', flex: 1 }}>
                        {chat.name}
                      </Text>
                      {chat.is_muted ? <BellOff size={13} color={colors.secondary} /> : null}
                    </View>
                    <Text numberOfLines={1} style={{ color: colors.secondary, fontSize: 11 }}>
                      {chat.last_message
                        ? `${chat.last_message.author_name ?? 'Member'}: ${chat.last_message.body ?? 'Attachment'}`
                        : 'No messages yet'}
                    </Text>
                  </View>
                  {chat.unread_count > 0 ? (
                    <View style={[styles.badge, { backgroundColor: colors.primary }]}>
                      <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '900' }}>{chat.unread_count}</Text>
                    </View>
                  ) : null}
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
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  avatar: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  badge: { minWidth: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
});
