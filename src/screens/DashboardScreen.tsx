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
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import {
  ArrowRight,
  Bell,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Database,
  Flame,
  Newspaper,
  Search,
  Target,
  TrendingUp,
  Zap,
} from 'lucide-react-native';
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
import { useNotificationStore } from '../stores/notificationStore';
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
  const storeUnreadCount = useNotificationStore((s) => s.unreadCount);
  const setStoreUnreadCount = useNotificationStore((s) => s.setUnreadCount);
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
      const nextUnread = payload.notifications?.unread_count ?? 0;
      setUnreadCount(nextUnread);
      setStoreUnreadCount(nextUnread);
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

  const handleOpenNotifications = useCallback(() => {
    router.push('/notifications' as Href);
  }, [router]);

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
          <View style={{ flex: 1, gap: 4 }}>
            <Pressable
              accessibilityRole="button"
              onPress={() => navigate('/D1' as Href)}
              style={[
                styles.examPill,
                {
                  backgroundColor: dark ? colors.slate100 : '#EEF4FF',
                  borderColor: dark ? colors.border : '#D6E2FF',
                },
              ]}
            >
              <Target size={12} color={colors.primary} strokeWidth={2.4} />
              <Text numberOfLines={1} style={{ color: colors.primary, fontSize: 11, fontWeight: '800', flexShrink: 1 }}>
                {dashboard?.target_label ?? 'AKHILAM PSC'}
              </Text>
              <ChevronDown size={13} color={colors.primary} strokeWidth={2.4} />
            </Pressable>
            <Text numberOfLines={1} style={{ color: colors.text, fontSize: 21, fontWeight: '900' }}>
              {dashboard?.greeting_name ?? 'Student'}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Search"
              onPress={() => navigate('/C11' as Href)}
              style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <Search size={18} color={colors.text} strokeWidth={2.2} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Notifications"
              onPress={handleOpenNotifications}
              style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <Bell size={18} color={colors.text} strokeWidth={2.2} />
              {(storeUnreadCount || unreadCount) > 0 ? (
                <View style={styles.unreadBadge}>
                  <Text style={styles.unreadBadgeText}>
                    {(storeUnreadCount || unreadCount) > 9 ? '9+' : storeUnreadCount || unreadCount}
                  </Text>
                </View>
              ) : null}
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Profile"
              onPress={() => navigate('/L1' as Href)}
              style={[styles.avatarBtn, { backgroundColor: '#1B439B' }]}
            >
              <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '900' }}>
                {(dashboard?.greeting_name ?? 'A').slice(0, 2).toUpperCase()}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Daily Study Goal Hero */}
        <LinearGradient
          colors={['#17105F', '#1E3A8A', '#2563EB']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCard}
        >
          <View style={styles.heroTopRow}>
            <View style={{ gap: 2 }}>
              <Text style={{ color: '#BFDBFE', fontSize: 11, fontWeight: '800', letterSpacing: 0.4 }}>
                DAILY STUDY GOAL
              </Text>
              <Text style={{ color: '#FFFFFF', fontSize: 20, fontWeight: '900' }}>
                {dashboard?.stats.studied_today_minutes ?? 0} / {dashboard?.stats.daily_goal_minutes ?? 30} min
              </Text>
            </View>
            <View style={styles.streakPill}>
              <Flame size={14} color="#FCD34D" strokeWidth={2.4} />
              <Text style={{ color: '#FEF3C7', fontSize: 12, fontWeight: '800' }}>
                {dashboard?.stats.streak_days ?? 0}d streak
              </Text>
            </View>
          </View>

          <View style={{ gap: 6 }}>
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${Math.min(100, dashboard?.stats.daily_goal_completion_pct ?? 0)}%` },
                ]}
              />
            </View>
            <View style={styles.heroBottomRow}>
              <Text style={{ color: '#DBEAFE', fontSize: 11, fontWeight: '700' }}>
                {dashboard?.stats.daily_goal_completion_pct ?? 0}% completed today
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => navigate('/D7' as Href)}
                style={({ pressed }) => [styles.heroCta, { opacity: pressed ? 0.85 : 1 }]}
              >
                <Text style={{ color: '#17105F', fontSize: 12, fontWeight: '800' }}>Continue Studying</Text>
                <ArrowRight size={14} color="#17105F" strokeWidth={2.4} />
              </Pressable>
            </View>
          </View>
        </LinearGradient>

        <QuickAccessGrid onNavigate={navigate} />

        {/* Continue Learning */}
        <View style={{ gap: 8 }}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('dashboard.continueLearning')}</Text>
            <Pressable onPress={() => navigate('/D7' as Href)}>
              <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '800' }}>{t('dashboard.viewAll')}</Text>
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
                <Card style={styles.listRowCard}>
                  <View style={[styles.rowIconBadge, { backgroundColor: dark ? colors.slate100 : '#EEF4FF' }]}>
                    <BookOpen size={17} color={colors.primary} strokeWidth={2.2} />
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>{item.title}</Text>
                    {item.subtitle ? (
                      <Text style={{ color: colors.secondary, fontSize: 11 }}>{item.subtitle}</Text>
                    ) : null}
                  </View>
                  <ChevronRight size={16} color={colors.secondary} />
                </Card>
              </Pressable>
            ))
          )}
        </View>

        {/* Daily Quiz */}
        {dailyQuizEnabled ? (
          <Card style={{ borderLeftWidth: 4, borderLeftColor: colors.saffron, gap: 10 }}>
            <View style={styles.heroTopRow}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <View style={[styles.miniIconBadge, { backgroundColor: dark ? colors.warningBg : '#FFF7ED' }]}>
                  <Zap size={14} color={colors.saffron} strokeWidth={2.4} />
                </View>
                <Text style={{ color: colors.saffron, fontSize: 11, fontWeight: '900' }}>DAILY QUIZ</Text>
              </View>
              {dashboard?.daily_quiz?.available ? (
                <Text style={{ color: colors.secondary, fontSize: 11, fontWeight: '700' }}>
                  {dashboard.daily_quiz.question_count ?? 10} Qs •{' '}
                  {Math.round((dashboard.daily_quiz.duration_sec ?? 600) / 60)}m
                </Text>
              ) : null}
            </View>
            <Text style={{ color: colors.text, fontSize: 15, fontWeight: '900' }}>
              {dashboard?.daily_quiz?.available
                ? dashboard.daily_quiz.title || 'Today’s Daily Quiz'
                : 'No Daily Quiz Scheduled Today'}
            </Text>
            {dashboard?.daily_quiz?.available ? (
              <PrimaryButton
                label={dashboard.daily_quiz.attempted ? 'View Daily Quiz' : 'Start Daily Quiz →'}
                variant="secondary"
                onPress={() => navigate('/daily-quiz' as Href)}
              />
            ) : null}
          </Card>
        ) : null}

        {/* Statistics */}
        <View style={{ gap: 8 }}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Learning Statistics</Text>
          <View style={styles.statsRow}>
            <Card style={[styles.statTile, { backgroundColor: dark ? colors.infoBg : '#EFF6FF', borderColor: dark ? colors.infoBorder : '#BFDBFE' }]}>
              <CheckCircle2 size={18} color={colors.primary} strokeWidth={2.2} />
              <Text style={[styles.statValue, { color: colors.primary }]}>
                {dashboard?.stats.questions_attempted ?? 0}
              </Text>
              <Text style={{ color: colors.secondary, fontSize: 11, fontWeight: '600' }}>Attempted</Text>
            </Card>
            <Card style={[styles.statTile, { backgroundColor: dark ? colors.successBg : '#ECFDF5', borderColor: dark ? colors.successBorder : '#A7F3D0' }]}>
              <TrendingUp size={18} color={colors.emerald} strokeWidth={2.2} />
              <Text style={[styles.statValue, { color: colors.emerald }]}>
                {dashboard?.stats.accuracy_pct ?? 0}%
              </Text>
              <Text style={{ color: colors.secondary, fontSize: 11, fontWeight: '600' }}>Accuracy</Text>
            </Card>
            <Card style={[styles.statTile, { backgroundColor: dark ? colors.warningBg : '#FFF7ED', borderColor: dark ? colors.warningBorder : '#FED7AA' }]}>
              <Database size={18} color={colors.saffron} strokeWidth={2.2} />
              <Text style={[styles.statValue, { color: colors.saffron }]}>
                {dashboard?.stats.available_questions ?? 0}
              </Text>
              <Text style={{ color: colors.secondary, fontSize: 11, fontWeight: '600' }}>Questions</Text>
            </Card>
          </View>
        </View>

        {/* Upcoming Exams */}
        <View style={{ gap: 8 }}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Upcoming Exams</Text>
            <Pressable onPress={() => navigate('/C6' as Href)}>
              <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '800' }}>All Alerts</Text>
            </Pressable>
          </View>
          {(dashboard?.upcoming_exams ?? []).length === 0 ? (
            <Card>
              <Text style={{ color: colors.secondary, fontSize: 12 }}>
                No upcoming exam dates published yet.
              </Text>
            </Card>
          ) : (
            dashboard?.upcoming_exams.map((exam) => (
              <Pressable key={exam.id} onPress={() => navigate('/C6' as Href)}>
                <Card style={styles.listRowCard}>
                  <View style={[styles.rowIconBadge, { backgroundColor: dark ? colors.slate100 : '#FEF2F2' }]}>
                    <Calendar size={17} color={colors.crimson} strokeWidth={2.2} />
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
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
                <Card style={styles.listRowCard}>
                  <View style={[styles.rowIconBadge, { backgroundColor: dark ? colors.slate100 : '#ECFEFF' }]}>
                    <Newspaper size={17} color="#0284C7" strokeWidth={2.2} />
                  </View>
                  <View style={{ flex: 1, gap: 3 }}>
                    <Text style={{ color: '#0284C7', fontSize: 10, fontWeight: '800' }}>
                      {(item.category ?? 'CURRENT AFFAIRS').toUpperCase()}{' '}
                      {item.published_date ? `• ${item.published_date}` : ''}
                    </Text>
                    <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>{item.title}</Text>
                  </View>
                  <ChevronRight size={16} color={colors.secondary} />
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
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  examPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  iconBtn: {
    width: 42,
    height: 42,
    borderWidth: 1,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  avatarBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#DC2626',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  unreadBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '900',
  },
  heroCard: {
    borderRadius: 20,
    padding: 18,
    gap: 14,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  heroBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
  },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  heroCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  progressTrack: {
    height: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.22)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#F59E0B',
  },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: 15, fontWeight: '900' },
  listRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
  },
  rowIconBadge: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniIconBadge: {
    width: 24,
    height: 24,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsRow: { flexDirection: 'row', gap: 10 },
  statTile: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 8,
    gap: 4,
  },
  statValue: { fontSize: 18, fontWeight: '900' },
});
