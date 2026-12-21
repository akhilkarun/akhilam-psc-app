import { useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Bell, CheckCheck, Settings } from 'lucide-react-native';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { AppHeader, Card } from '../../components/ui/AppPrimitives';
import { resolveNotificationHref } from '../../services/pushNotificationManager';
import { useNotificationStore } from '../../stores/notificationStore';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { type NotificationItem, notificationApiService } from './services/notificationApiService';

const FILTERS = ['all', 'unread', 'read'] as const;

export function NotificationCenterScreen() {
  const router = useRouter();
  const { colors, spacing } = useAppTheme();
  const setUnreadCount = useNotificationStore((s) => s.setUnreadCount);
  const latestIncoming = useNotificationStore((s) => s.latestIncoming);

  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (targetPage = 1, isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else if (targetPage === 1) {
        setLoading(true);
      }
      setError(null);
      try {
        const res = await notificationApiService.fetchNotifications({
          page: targetPage,
          per_page: 20,
          filter,
        });
        setUnreadCount(res.unreadCount);
        setPage(res.currentPage);
        setLastPage(res.lastPage);
        setItems((prev) => (targetPage === 1 ? res.items : [...prev, ...res.items]));
      } catch (err) {
        setError((err as ApiError).message || 'Unable to load notifications.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [filter, setUnreadCount],
  );

  useEffect(() => {
    load(1).catch(() => undefined);
  }, [load]);

  useEffect(() => {
    if (!latestIncoming) return;
    setItems((prev) => {
      if (prev.some((i) => i.id === latestIncoming.id)) return prev;
      return [latestIncoming, ...prev];
    });
  }, [latestIncoming]);

  const handlePressItem = async (item: NotificationItem) => {
    if (!item.read) {
      setItems((prev) =>
        prev.map((row) => (row.id === item.id ? { ...row, read: true, read_at: new Date().toISOString() } : row)),
      );
      notificationApiService
        .markRead(item.id)
        .then((res) => setUnreadCount(res.unreadCount))
        .catch(() => undefined);
    }

    if (item.deep_link) {
      router.push(resolveNotificationHref(item.deep_link, item.data));
    }
  };

  const handleMarkAll = async () => {
    try {
      const res = await notificationApiService.markAllRead();
      setUnreadCount(res.unreadCount);
      setItems((prev) => prev.map((row) => ({ ...row, read: true, read_at: row.read_at ?? new Date().toISOString() })));
    } catch (err) {
      Alert.alert('Unable to Update', (err as ApiError).message || 'Could not mark notifications as read.');
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.canvas }]} edges={['top']}>
      <AppHeader
        title="Notifications"
        subtitle="Alerts, reminders & community updates"
        showBack
        right={
          <View style={styles.headerActions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Mark all read"
              onPress={handleMarkAll}
              style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <CheckCheck size={18} color={colors.primary} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Notification preferences"
              onPress={() => router.push('/profile/notifications' as Href)}
              style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <Settings size={18} color={colors.text} />
            </Pressable>
          </View>
        }
      />

      <View style={[styles.filterRow, { paddingHorizontal: spacing.lg }]}>
        {FILTERS.map((f) => {
          const active = filter === f;
          return (
            <Pressable
              key={f}
              onPress={() => setFilter(f)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? colors.primary : colors.surface,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}
            >
              <Text style={[styles.chipText, { color: active ? '#FFFFFF' : colors.text }]}>
                {f.toUpperCase()}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {loading && items.length === 0 ? (
        <View style={{ padding: spacing.lg }}>
          <LoadingState message="Loading notifications..." />
        </View>
      ) : error && items.length === 0 ? (
        <View style={{ padding: spacing.lg }}>
          <ErrorState title="Could not load notifications" message={error} onRetry={() => load(1)} />
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: spacing.lg, gap: 10, paddingBottom: 32 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(1, true)} />}
          onEndReached={() => {
            if (page < lastPage && !loading) {
              load(page + 1).catch(() => undefined);
            }
          }}
          onEndReachedThreshold={0.4}
          ListEmptyComponent={
            <EmptyState
              title="You're all caught up"
              description="New PSC alerts, study reminders, and community updates will appear here."
            />
          }
          renderItem={({ item }) => (
            <Pressable onPress={() => handlePressItem(item)}>
              <Card
                style={[
                  styles.itemCard,
                  !item.read && { borderColor: colors.primary, borderWidth: 1.4 },
                ]}
              >
                <View style={styles.itemRow}>
                  <View style={[styles.iconWrap, { backgroundColor: item.read ? colors.slate100 : colors.infoBg }]}>
                    <Bell size={16} color={item.read ? colors.slate500 : colors.primary} />
                  </View>
                  <View style={{ flex: 1, gap: 3 }}>
                    <View style={styles.titleRow}>
                      <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
                        {item.title || 'Notification'}
                      </Text>
                      {!item.read ? <View style={[styles.dot, { backgroundColor: colors.primary }]} /> : null}
                    </View>
                    {item.body ? (
                      <Text style={[styles.body, { color: colors.secondary }]} numberOfLines={3}>
                        {item.body}
                      </Text>
                    ) : null}
                    <View style={styles.metaRow}>
                      <Text style={[styles.category, { color: colors.primary }]}>
                        {item.category.replace(/_/g, ' ').toUpperCase()}
                      </Text>
                      <Text style={[styles.time, { color: colors.slate500 }]}>
                        {new Date(item.created_at).toLocaleDateString()}
                      </Text>
                    </View>
                  </View>
                </View>
              </Card>
            </Pressable>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  headerActions: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: { fontSize: 11, fontWeight: '800', letterSpacing: 0.4 },
  itemCard: { padding: 14 },
  itemRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  title: { fontSize: 14, fontWeight: '800', flex: 1 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  body: { fontSize: 13, lineHeight: 18 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  category: { fontSize: 10, fontWeight: '800' },
  time: { fontSize: 11 },
});
