import { useCallback, useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { EmptyState, ErrorState, LoadingState } from '../components/feedback/StateViews';
import { QuickAccessGrid } from '../components/dashboard/QuickAccessGrid';
import { Card, PrimaryButton } from '../components/ui/AppPrimitives';
import {
  dashboardApiService,
  type DashboardPayload,
} from '../features/dashboard/services/dashboardApiService';
import { useTranslation } from '../i18n';
import { useFeatureConfigStore } from '../stores/featureConfigStore';
import { useAppTheme } from '../theme';
import type { ApiError } from '../types';

export function DashboardScreen() {
  const router = useRouter();
  const { dark, colors, radius, spacing } = useAppTheme();
  const { t } = useTranslation();
  const featureFlags = useFeatureConfigStore((state) => state.flags);
  const featuresInitialized = useFeatureConfigStore((state) => state.initialized);
  const dailyQuizEnabled = !featuresInitialized || featureFlags.daily_quiz === true;
  const communityEnabled = !featuresInitialized || featureFlags.community === true;

  const [dashboard, setDashboard] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notificationsList, setNotificationsList] = useState<
    Array<{ id: string; title: string; body: string; created_at: string; read_at: string | null }>
  >([]);
  const [selectedAffair, setSelectedAffair] = useState<DashboardPayload['current_affairs'][number] | null>(null);

  const loadDashboard = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const payload = await dashboardApiService.fetchDashboard();
      setDashboard(payload);
      setUnreadCount(payload.notifications?.unread_count ?? 0);
      if (payload.notifications?.recent) {
        setNotificationsList(
          payload.notifications.recent.map((n) => ({
            id: n.id,
            title: n.title,
            body: n.body ?? '',
            created_at: n.created_at ?? '',
            read_at: n.read_at ?? null,
          })),
        );
      }
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load dashboard.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard().catch(() => undefined);
  }, [loadDashboard]);

  const handleOpenNotifications = useCallback(async () => {
    setNotificationsOpen(true);
    try {
      const res = await dashboardApiService.fetchNotifications();
      setUnreadCount(res.unreadCount);
      setNotificationsList(res.items);
    } catch {
      // Keep existing list on transient error
    }
  }, []);

  const handleMarkAllRead = useCallback(async () => {
    try {
      await dashboardApiService.markAllNotificationsRead();
      setUnreadCount(0);
      setNotificationsList((prev) => prev.map((n) => ({ ...n, read_at: new Date().toISOString() })));
    } catch {
      // Ignore transient error
    }
  }, []);

  const navigate = useCallback(
    (route: Href) => {
      router.push(route);
    },
    [router],
  );

  if (loading && !dashboard) {
    return (
      <View style={[styles.root, { backgroundColor: dark ? colors.canvas : '#F4F7FC', justifyContent: 'center', padding: spacing.lg }]}>
        <StatusBar style={dark ? 'light' : 'dark'} />
        <LoadingState message="Loading your preparation dashboard..." />
      </View>
    );
  }

  if (error && !dashboard) {
    return (
      <View style={[styles.root, { backgroundColor: dark ? colors.canvas : '#F4F7FC', justifyContent: 'center', padding: spacing.lg }]}>
        <StatusBar style={dark ? 'light' : 'dark'} />
        <ErrorState title="Dashboard Unavailable" message={error} onRetry={() => loadDashboard()} />
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: dark ? colors.canvas : '#F4F7FC' }]}>
      <StatusBar style={dark ? 'light' : 'dark'} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { padding: spacing.md, gap: 16, paddingBottom: 28 },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadDashboard(true)}
            tintColor="#1B439B"
            colors={['#1B439B']}
          />
        }
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.secondary, fontSize: 12, fontWeight: '700' }}>
              {dashboard?.target_label ?? 'AKHILAM PSC'}
            </Text>
            <Text style={{ color: colors.text, fontSize: 20, fontWeight: '900', marginTop: 2 }}>
              {dashboard?.greeting_name ?? 'Student'}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Pressable
              accessibilityRole="button"
              onPress={handleOpenNotifications}
              style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <Text style={{ color: colors.text, fontSize: 14, fontWeight: '800' }}>
                🔔 {unreadCount > 0 ? unreadCount : ''}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => navigate('/L1' as Href)}
              style={[styles.iconBtn, { backgroundColor: '#1B439B', borderColor: '#1B439B' }]}
            >
              <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '900' }}>
                {(dashboard?.greeting_name ?? 'A').slice(0, 2).toUpperCase()}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Preparation Summary */}
        <Card style={{ backgroundColor: '#1B439B', borderWidth: 0, gap: 10 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ color: '#DBEAFE', fontSize: 11, fontWeight: '800' }}>
              Daily Study Goal
            </Text>
            <Text style={{ color: '#FCD34D', fontSize: 12, fontWeight: '900' }}>
              🔥 {dashboard?.stats.streak_days ?? 0}d streak
            </Text>
          </View>
          <Text style={{ color: '#FFFFFF', fontSize: 18, fontWeight: '900' }}>
            {dashboard?.stats.studied_today_minutes ?? 0} / {dashboard?.stats.daily_goal_minutes ?? 30} min ({dashboard?.stats.daily_goal_completion_pct ?? 0}%)
          </Text>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${Math.min(100, dashboard?.stats.daily_goal_completion_pct ?? 0)}%` },
              ]}
            />
          </View>
          <PrimaryButton
            label="Continue Studying"
            onPress={() => navigate('/D7' as Href)}
          />
        </Card>

        <QuickAccessGrid onNavigate={navigate} />

        {/* Continue Learning */}
        <View style={{ gap: 8 }}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('dashboard.continueLearning')}</Text>
            <Pressable onPress={() => navigate('/D7' as Href)}>
              <Text style={{ color: '#1B439B', fontSize: 12, fontWeight: '800' }}>{t('dashboard.viewAll')}</Text>
            </Pressable>
          </View>
          {(dashboard?.continue_learning ?? []).length === 0 ? (
            <Card>
              <Text style={{ color: colors.secondary, fontSize: 12 }}>
                Start a topic or mock test to see your recent progress here.
              </Text>
            </Card>
          ) : (
            dashboard?.continue_learning.map((item, idx) => (
              <Pressable key={item.id ?? `${item.title}-${idx}`} onPress={() => navigate('/F1' as Href)}>
                <Card style={{ gap: 4 }}>
                  <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>{item.title}</Text>
                  {item.subtitle ? (
                    <Text style={{ color: colors.secondary, fontSize: 11 }}>{item.subtitle}</Text>
                  ) : null}
                </Card>
              </Pressable>
            ))
          )}
        </View>

        {/* Daily Quiz */}
        {dailyQuizEnabled ? (
          <Card style={{ borderLeftWidth: 4, borderLeftColor: colors.saffron, gap: 8 }}>
            <Text style={{ color: colors.saffron, fontSize: 10, fontWeight: '900' }}>DAILY QUIZ</Text>
            <Text style={{ color: colors.text, fontSize: 15, fontWeight: '900' }}>
              {dashboard?.daily_quiz?.available
                ? dashboard.daily_quiz.title || 'Today’s Daily Quiz'
                : 'No Daily Quiz Scheduled Today'}
            </Text>
            {dashboard?.daily_quiz?.available ? (
              <>
                <Text style={{ color: colors.secondary, fontSize: 12 }}>
                  {dashboard.daily_quiz.question_count ?? 10} Questions •{' '}
                  {Math.round((dashboard.daily_quiz.duration_sec ?? 600) / 60)} mins
                </Text>
                <PrimaryButton
                  label={dashboard.daily_quiz.attempted ? 'View Daily Quiz' : 'Start Daily Quiz'}
                  onPress={() => navigate('/daily-quiz' as Href)}
                />
              </>
            ) : null}
          </Card>
        ) : null}

        {/* Statistics */}
        <Card style={{ gap: 10 }}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Learning Statistics</Text>
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: colors.primary }]}>
                {dashboard?.stats.questions_attempted ?? 0}
              </Text>
              <Text style={{ color: colors.secondary, fontSize: 11 }}>Attempted</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: colors.emerald }]}>
                {dashboard?.stats.accuracy_pct ?? 0}%
              </Text>
              <Text style={{ color: colors.secondary, fontSize: 11 }}>Accuracy</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: colors.saffron }]}>
                {dashboard?.stats.available_questions ?? 0}
              </Text>
              <Text style={{ color: colors.secondary, fontSize: 11 }}>Question Bank</Text>
            </View>
          </View>
        </Card>

        {/* Upcoming Exams */}
        <View style={{ gap: 8 }}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Upcoming Exams</Text>
          {(dashboard?.upcoming_exams ?? []).length === 0 ? (
            <Card>
              <Text style={{ color: colors.secondary, fontSize: 12 }}>
                No upcoming exam dates published yet.
              </Text>
            </Card>
          ) : (
            dashboard?.upcoming_exams.map((exam) => (
              <Pressable key={exam.id} onPress={() => navigate('/C6' as Href)}>
                <Card style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <View style={{ flex: 1, gap: 3 }}>
                    <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>{exam.title}</Text>
                    {exam.subtitle ? (
                      <Text style={{ color: colors.secondary, fontSize: 11 }}>{exam.subtitle}</Text>
                    ) : null}
                  </View>
                  {exam.exam_date ? (
                    <Text style={{ color: colors.primary, fontSize: 11, fontWeight: '800' }}>{exam.exam_date}</Text>
                  ) : null}
                </Card>
              </Pressable>
            ))
          )}
        </View>

        {/* Current Affairs */}
        <View style={{ gap: 8 }}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Current Affairs</Text>
          {(dashboard?.current_affairs ?? []).length === 0 ? (
            <Card>
              <Text style={{ color: colors.secondary, fontSize: 12 }}>
                No current affairs updates available right now.
              </Text>
            </Card>
          ) : (
            dashboard?.current_affairs.map((item) => (
              <Pressable key={item.id} onPress={() => setSelectedAffair(item)}>
                <Card style={{ gap: 4 }}>
                  <Text style={{ color: colors.primary, fontSize: 10, fontWeight: '800' }}>
                    {item.category ?? 'CURRENT AFFAIRS'} {item.published_date ? `• ${item.published_date}` : ''}
                  </Text>
                  <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>{item.title}</Text>
                </Card>
              </Pressable>
            ))
          )}
        </View>

        {communityEnabled ? (
          <Card style={{ gap: 8 }}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('dashboard.communityTitle')}</Text>
            <Text style={{ color: colors.secondary, fontSize: 12 }}>
              {t('dashboard.communityPageSubtitle')}
            </Text>
            <PrimaryButton
              label={t('dashboard.joinDiscussion')}
              variant="secondary"
              onPress={() => navigate('/community' as Href)}
            />
          </Card>
        ) : null}
      </ScrollView>

      {/* Notifications Modal */}
      <Modal
        transparent
        visible={notificationsOpen}
        animationType="fade"
        onRequestClose={() => setNotificationsOpen(false)}
      >
        <Pressable
          onPress={() => setNotificationsOpen(false)}
          style={{
            flex: 1,
            backgroundColor: colors.overlay,
            justifyContent: 'center',
            padding: spacing.lg,
          }}
        >
          <Pressable
            onPress={() => undefined}
            style={{
              backgroundColor: colors.surface,
              borderRadius: radius.xl,
              padding: spacing.xl,
              maxWidth: 460,
              width: '100%',
              alignSelf: 'center',
              gap: spacing.md,
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: colors.text, fontSize: 16, fontWeight: '800' }}>
                {t('dashboard.notificationsTitle')}
              </Text>
              {unreadCount > 0 ? (
                <Pressable onPress={handleMarkAllRead}>
                  <Text style={{ color: '#1B439B', fontSize: 11, fontWeight: '700' }}>
                    {t('dashboard.markAllRead')}
                  </Text>
                </Pressable>
              ) : null}
            </View>

            {notificationsList.length === 0 ? (
              <EmptyState
                title="No notifications"
                description="You are all caught up."
              />
            ) : (
              notificationsList.map((n) => (
                <View
                  key={n.id}
                  style={{
                    borderRadius: radius.md,
                    backgroundColor: dark ? colors.slate100 : '#F4F7FC',
                    padding: spacing.md,
                    gap: 3,
                  }}
                >
                  <Text style={{ color: colors.text, fontSize: 12.5, fontWeight: '700' }}>{n.title}</Text>
                  {n.body ? <Text style={{ color: colors.secondary, fontSize: 11 }}>{n.body}</Text> : null}
                </View>
              ))
            )}

            <PrimaryButton label={t('common.close')} onPress={() => setNotificationsOpen(false)} />
          </Pressable>
        </Pressable>
      </Modal>

      {/* Current Affairs Modal */}
      <Modal
        transparent
        visible={selectedAffair !== null}
        animationType="fade"
        onRequestClose={() => setSelectedAffair(null)}
      >
        <Pressable
          onPress={() => setSelectedAffair(null)}
          style={{
            flex: 1,
            backgroundColor: colors.overlay,
            justifyContent: 'center',
            padding: spacing.lg,
          }}
        >
          <Pressable
            onPress={() => undefined}
            style={{
              backgroundColor: colors.surface,
              borderRadius: radius.xl,
              padding: spacing.xl,
              maxWidth: 480,
              width: '100%',
              alignSelf: 'center',
              gap: spacing.sm,
            }}
          >
            {selectedAffair ? (
              <>
                <Text style={{ color: '#1B439B', fontSize: 11, fontWeight: '800' }}>
                  {selectedAffair.category ?? 'CURRENT AFFAIRS'}{' '}
                  {selectedAffair.published_date ? `• ${selectedAffair.published_date}` : ''}
                </Text>
                <Text style={{ color: colors.text, fontSize: 16, fontWeight: '800', lineHeight: 22 }}>
                  {selectedAffair.title}
                </Text>
                {selectedAffair.summary ? (
                  <Text style={{ color: colors.secondary, fontSize: 13, lineHeight: 20, marginTop: 4 }}>
                    {selectedAffair.summary}
                  </Text>
                ) : null}
              </>
            ) : null}
            <PrimaryButton
              label={t('common.close')}
              onPress={() => setSelectedAffair(null)}
              style={{ marginTop: spacing.sm }}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  iconBtn: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTrack: {
    height: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.2)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#F59E0B',
  },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: 15, fontWeight: '900' },
  statsRow: { flexDirection: 'row', gap: 10 },
  statBox: { flex: 1, alignItems: 'center', paddingVertical: 8, gap: 2 },
  statValue: { fontSize: 18, fontWeight: '900' },
});
