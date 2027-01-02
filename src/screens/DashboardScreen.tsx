import { useCallback, useEffect, useState } from 'react';
import {
  Image,
  Modal,
  Platform,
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowRight,
  Bell,
  BookOpen,
  Brain,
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
} from 'lucide-react-native';
import { EmptyState, ErrorState, LoadingState } from '../components/feedback/StateViews';
import { QuickAccessGrid } from '../components/dashboard/QuickAccessGrid';
import { GlassScreen } from '../components/glass';
import { AppLogo, Card, PrimaryButton } from '../components/ui/AppPrimitives';

const HERO_BG = require('../../assets/home-hero-bg.jpg');
import {
  dashboardApiService,
  type DashboardPayload,
} from '../features/dashboard/services/dashboardApiService';
import { useTranslation } from '../i18n';
import { useActivityStore } from '../stores/activityStore';
import { useFeatureConfigStore } from '../stores/featureConfigStore';
import { useNotificationStore } from '../stores/notificationStore';
import { useAppTheme } from '../theme';
import type { ApiError } from '../types';

export function DashboardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { dark, colors, gradients, interaction, radius, shadows, spacing } = useAppTheme();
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
  const liveActiveMinutes = useActivityStore((s) => s.activeUsageMinutes);
  const liveStreakDays = useActivityStore((s) => s.currentStreakDays);
  const liveDailyGoal = useActivityStore((s) => s.dailyGoalMinutes);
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
  }, [setStoreUnreadCount]);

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
      <GlassScreen style={{ justifyContent: 'center', padding: spacing.lg }}>
        <StatusBar style={dark ? 'light' : 'dark'} />
        <LoadingState message="Loading your preparation dashboard..." />
      </GlassScreen>
    );
  }

  if (error && !dashboard) {
    return (
      <GlassScreen style={{ justifyContent: 'center', padding: spacing.lg }}>
        <StatusBar style={dark ? 'light' : 'dark'} />
        <ErrorState title="Dashboard Unavailable" message={error} onRetry={() => loadDashboard()} />
      </GlassScreen>
    );
  }

  const dailyGoalMinutes = dashboard?.stats.daily_goal_minutes ?? liveDailyGoal ?? 30;
  const activeTodayMinutes = Math.max(dashboard?.stats.studied_today_minutes ?? 0, liveActiveMinutes);
  const goalPct = dailyGoalMinutes > 0
    ? Math.min(100, Math.max(0, Math.round((activeTodayMinutes / dailyGoalMinutes) * 100)))
    : 0;
  const remainingMinutes = Math.max(0, dailyGoalMinutes - activeTodayMinutes);
  const displayStreak = Math.max(dashboard?.stats.streak_days ?? 0, liveStreakDays);
  const unread = storeUnreadCount || unreadCount;

  return (
    <GlassScreen>
      <StatusBar style="light" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 32 },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadDashboard(true)}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        {/* Full-bleed Hero Artwork Banner + Real Frosted Glass Daily Study Goal */}
        <View style={{ width: '100%', backgroundColor: '#0B2252', overflow: 'hidden' }}>
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            <Image
              source={HERO_BG}
              resizeMode="cover"
              style={{ width: '100%', height: '100%' }}
              accessibilityIgnoresInvertColors
            />
          </View>
          {/* Smooth bottom fade into active theme canvas */}
          <LinearGradient
            pointerEvents="none"
            colors={['rgba(11,34,82,0.16)', 'rgba(11,34,82,0.06)', 'rgba(18,45,107,0.34)', colors.canvas]}
            locations={[0, 0.55, 0.84, 1]}
            style={StyleSheet.absoluteFill}
          />

          <View
            style={{
              paddingHorizontal: spacing.lg,
              paddingTop: Math.max(insets.top + 8, 22),
              paddingBottom: 16,
              gap: 14,
            }}
          >
            {/* Brand Top Bar */}
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9, flex: 1 }}>
                <AppLogo size={38} />
                <View>
                  <Text
                    style={{
                      fontSize: 16.5,
                      fontWeight: '800',
                      letterSpacing: 0.3,
                      color: '#FFFFFF',
                    }}
                  >
                    AKHILAM <Text style={{ color: '#FFB84D' }}>PSC</Text>
                  </Text>
                  <Text
                    style={{
                      fontSize: 9.5,
                      fontWeight: '700',
                      letterSpacing: 1.8,
                      color: 'rgba(255,255,255,0.86)',
                      marginTop: -1,
                    }}
                  >
                    LEARNING APP
                  </Text>
                </View>
              </View>

              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Search"
                  onPress={() => navigate('/C11' as Href)}
                  style={({ pressed }) => ({
                    width: 38,
                    height: 38,
                    borderRadius: 19,
                    borderWidth: 1,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: 'rgba(255,255,255,0.16)',
                    borderColor: 'rgba(255,255,255,0.34)',
                    transform: [{ scale: pressed ? interaction.pressScale : 1 }],
                  })}
                >
                  <Search size={17} color="#FFFFFF" strokeWidth={2.1} />
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Notifications"
                  onPress={handleOpenNotifications}
                  style={({ pressed }) => ({
                    width: 38,
                    height: 38,
                    borderRadius: 19,
                    borderWidth: 1,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: 'rgba(255,255,255,0.16)',
                    borderColor: 'rgba(255,255,255,0.34)',
                    transform: [{ scale: pressed ? interaction.pressScale : 1 }],
                  })}
                >
                  <Bell size={17} color="#FFFFFF" strokeWidth={2.1} />
                  {unread > 0 ? (
                    <View style={styles.unreadBadge}>
                      <Text style={styles.unreadBadgeText}>
                        {unread > 9 ? '9+' : unread}
                      </Text>
                    </View>
                  ) : null}
                </Pressable>
              </View>
            </View>

            {/* Greeting opposite clean graduation cap & books illustration */}
            <View style={{ maxWidth: '60%', gap: 2, minHeight: 112, justifyContent: 'center' }}>
              <Text style={{ color: 'rgba(255,255,255,0.92)', fontSize: 14, fontWeight: '600' }}>
                {new Date().getHours() < 12
                  ? 'Good Morning'
                  : new Date().getHours() < 17
                    ? 'Good Afternoon'
                    : 'Good Evening'}
              </Text>
              <Text
                numberOfLines={1}
                style={{
                  color: '#FFFFFF',
                  fontSize: 26,
                  fontWeight: '800',
                  letterSpacing: -0.4,
                }}
              >
                {dashboard?.greeting_name ?? 'Student'}
              </Text>
              <Text style={{ color: 'rgba(255,255,255,0.88)', fontSize: 13, lineHeight: 18 }}>
                Let’s continue your{'\n'}PSC preparation
              </Text>
            </View>

            {/* Crisp Frosted Liquid Glass Daily Study Goal Card */}
            <LinearGradient
              colors={['rgba(12,35,88,0.72)', 'rgba(24,62,150,0.62)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                borderRadius: 22,
                padding: 16,
                gap: 12,
                borderWidth: 1,
                borderColor: 'rgba(255,255,255,0.34)',
                borderTopColor: 'rgba(255,255,255,0.62)',
              }}
            >
              <View style={styles.heroTopRow}>
                <View style={{ gap: 4 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Target size={15} color="#FFB84D" strokeWidth={2.3} />
                    <Text style={{ color: '#FFFFFF', fontSize: 13.5, fontWeight: '700' }}>
                      Daily Study Goal
                    </Text>
                  </View>
                  <Text
                    style={{
                      color: '#FFFFFF',
                      fontSize: 28,
                      fontWeight: '800',
                      letterSpacing: -0.5,
                      fontVariant: ['tabular-nums'],
                    }}
                  >
                    {activeTodayMinutes}
                    <Text style={{ color: 'rgba(255,255,255,0.82)', fontSize: 18, fontWeight: '600' }}>
                      {' '}/ {dailyGoalMinutes} min
                    </Text>
                  </Text>
                </View>

                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 5,
                    paddingHorizontal: 11,
                    paddingVertical: 6,
                    borderRadius: radius.pill,
                    backgroundColor: 'rgba(255,255,255,0.18)',
                    borderWidth: 1,
                    borderColor: 'rgba(255,255,255,0.36)',
                  }}
                >
                  <Flame size={14} color="#FFB84D" strokeWidth={2.3} />
                  <Text style={{ color: '#FFFFFF', fontSize: 12.5, fontWeight: '700' }}>
                    {displayStreak}d streak
                  </Text>
                </View>
              </View>

              <View
                style={{
                  height: 7,
                  borderRadius: 4,
                  backgroundColor: 'rgba(255,255,255,0.24)',
                  overflow: 'hidden',
                }}
              >
                <View
                  style={{
                    height: '100%',
                    width: `${Math.max(goalPct, 2)}%`,
                    borderRadius: 4,
                    backgroundColor: '#FFB84D',
                  }}
                />
              </View>

              <View style={styles.heroBottomRow}>
                <Text
                  style={{
                    color: '#FFFFFF',
                    fontSize: 12.5,
                    fontWeight: '600',
                    fontVariant: ['tabular-nums'],
                  }}
                >
                  {goalPct}% · {remainingMinutes > 0 ? `${remainingMinutes}m left` : 'Goal complete'}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => navigate('/D7' as Href)}
                  style={({ pressed }) => ({
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 6,
                    paddingHorizontal: 15,
                    paddingVertical: 9,
                    borderRadius: radius.pill,
                    backgroundColor: '#FFFFFF',
                    opacity: pressed ? 0.9 : 1,
                    transform: [{ scale: pressed ? interaction.pressScale : 1 }],
                  })}
                >
                  <Text style={{ color: '#C25900', fontSize: 12.5, fontWeight: '800' }}>
                    Continue Studying
                  </Text>
                  <ArrowRight size={14} color="#C25900" strokeWidth={2.4} />
                </Pressable>
              </View>
            </LinearGradient>
          </View>
        </View>

        {/* Padded Content Area below Hero */}
        <View style={{ paddingHorizontal: spacing.lg, gap: 18 }}>
          {/* Active Target Exam Switcher Strip */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Switch target examination"
            onPress={() => navigate('/D1' as Href)}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              paddingHorizontal: 13,
              paddingVertical: 9,
              borderRadius: radius.md,
              borderWidth: 1,
              backgroundColor: colors.glassFillStrong,
              borderColor: colors.glassBorder,
              borderTopColor: colors.glassHighlight,
              opacity: pressed ? 0.85 : 1,
            })}
          >
            <View
              style={{
                width: 24,
                height: 24,
                borderRadius: 8,
                backgroundColor: colors.primarySoft,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Target size={14} color={colors.primary} strokeWidth={2.2} />
            </View>
            <Text numberOfLines={1} style={{ flex: 1, color: colors.text, fontSize: 13, fontWeight: '700' }}>
              {dashboard?.target_label ?? 'Select Target Exam'}
            </Text>
            <ChevronDown size={16} color={colors.secondary} strokeWidth={2} />
          </Pressable>

          <QuickAccessGrid onNavigate={navigate} />

        {/* Continue Learning */}
        <View style={{ gap: 10 }}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.ink }]}>
              {t('dashboard.continueLearning')}
            </Text>
            <Pressable
              accessibilityRole="link"
              onPress={() => navigate('/D7' as Href)}
              style={styles.viewAllBtn}
            >
              <Text style={{ color: colors.accentText, fontSize: 12, fontWeight: '700' }}>
                {t('dashboard.viewAll')}
              </Text>
              <ChevronRight size={14} color={colors.accentText} strokeWidth={2} />
            </Pressable>
          </View>
          {(dashboard?.continue_learning ?? []).length === 0 ? (
            <Card style={{ borderRadius: 18 }}>
              <Text style={{ color: colors.inkSecondary, fontSize: 12.5 }}>
                Start a topic or mock test to see your recent progress here.
              </Text>
            </Card>
          ) : (
            dashboard?.continue_learning.map((item, idx) => (
              <Pressable
                key={item.id ?? `${item.title}-${idx}`}
                onPress={() => navigate('/F1' as Href)}
                style={({ pressed }) => [
                  styles.learningRow,
                  Platform.OS === 'ios' ? shadows.card : null,
                  {
                    backgroundColor: colors.glassFillStrong,
                    borderColor: colors.glassBorder,
                    borderTopColor: colors.glassHighlight,
                    transform: [{ scale: pressed ? interaction.pressScale : 1 }],
                  },
                ]}
              >
                <View
                  style={[
                    styles.rowIconBadge,
                    { backgroundColor: colors.primarySoft },
                  ]}
                >
                  <BookOpen size={18} color={colors.primary} strokeWidth={2} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text numberOfLines={2} style={[styles.learningTitle, { color: colors.ink }]}>
                    {item.title}
                  </Text>
                  {item.subtitle ? (
                    <Text numberOfLines={1} style={{ color: colors.inkSecondary, fontSize: 11.5 }}>
                      {item.subtitle}
                    </Text>
                  ) : null}
                </View>
                <ChevronRight size={17} color={colors.slate500} strokeWidth={2} />
              </Pressable>
            ))
          )}
        </View>

        {/* Daily Quiz */}
        {dailyQuizEnabled ? (
          <Card style={{ gap: 10, borderColor: colors.primaryBorder }}>
            <View style={styles.heroTopRow}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View style={[styles.miniIconBadge, { backgroundColor: colors.accentSoft }]}>
                  <Brain size={15} color={colors.accent} strokeWidth={2} />
                </View>
                <Text style={{ color: colors.accent, fontSize: 11, fontWeight: '800', letterSpacing: 0.5 }}>
                  DAILY QUIZ
                </Text>
              </View>
              {dashboard?.daily_quiz?.available ? (
                <Text style={{ color: colors.inkSecondary, fontSize: 11.5, fontWeight: '700', fontVariant: ['tabular-nums'] }}>
                  {dashboard.daily_quiz.question_count ?? 10} Qs ·{' '}
                  {Math.round((dashboard.daily_quiz.duration_sec ?? 600) / 60)}m
                </Text>
              ) : null}
            </View>
            <Text style={{ color: colors.ink, fontSize: 15, fontWeight: '700' }}>
              {dashboard?.daily_quiz?.available
                ? dashboard.daily_quiz.title || 'Today’s Daily Quiz'
                : 'No Daily Quiz Scheduled Today'}
            </Text>
            {dashboard?.daily_quiz?.available ? (
              <PrimaryButton
                label={dashboard.daily_quiz.attempted ? 'View Daily Quiz' : 'Start Daily Quiz'}
                onPress={() => navigate('/daily-quiz' as Href)}
              />
            ) : null}
          </Card>
        ) : null}

        {/* Statistics — Clean Solid-Safe Glass 3-Column Tiles */}
        <View style={{ gap: 10 }}>
          <Text style={[styles.sectionTitle, { color: colors.ink }]}>Learning Statistics</Text>
          <View
            style={{
              flexDirection: 'row',
              backgroundColor: colors.surface,
              borderColor: colors.glassBorder,
              borderTopColor: colors.glassHighlight,
              borderWidth: 1,
              borderRadius: radius.lg,
              overflow: 'hidden',
            }}
          >
            <View
              style={{
                flex: 1,
                alignItems: 'center',
                paddingVertical: 16,
                gap: 5,
                borderRightWidth: StyleSheet.hairlineWidth,
                borderRightColor: colors.divider,
              }}
            >
              <View style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
                <CheckCircle2 size={17} color={colors.primary} strokeWidth={2.1} />
              </View>
              <Text style={[styles.statValue, { color: colors.primary }]}>
                {dashboard?.stats.questions_attempted ?? 0}
              </Text>
              <Text style={{ color: colors.secondary, fontSize: 11.5, fontWeight: '600' }}>Attempted</Text>
            </View>

            <View
              style={{
                flex: 1,
                alignItems: 'center',
                paddingVertical: 16,
                gap: 5,
                borderRightWidth: StyleSheet.hairlineWidth,
                borderRightColor: colors.divider,
              }}
            >
              <View style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: colors.successBg, alignItems: 'center', justifyContent: 'center' }}>
                <TrendingUp size={17} color={colors.success} strokeWidth={2.1} />
              </View>
              <Text style={[styles.statValue, { color: colors.success }]}>
                {dashboard?.stats.accuracy_pct ?? 0}%
              </Text>
              <Text style={{ color: colors.secondary, fontSize: 11.5, fontWeight: '600' }}>Accuracy</Text>
            </View>

            <View
              style={{
                flex: 1,
                alignItems: 'center',
                paddingVertical: 16,
                gap: 5,
              }}
            >
              <View style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
                <Database size={17} color={colors.accent} strokeWidth={2.1} />
              </View>
              <Text style={[styles.statValue, { color: colors.accent }]}>
                {dashboard?.stats.available_questions ?? 0}
              </Text>
              <Text style={{ color: colors.secondary, fontSize: 11.5, fontWeight: '600' }}>Questions</Text>
            </View>
          </View>
        </View>

        {/* Upcoming Exams */}
        <View style={{ gap: 10 }}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.ink }]}>Upcoming Exams</Text>
            <Pressable onPress={() => navigate('/C6' as Href)} style={styles.viewAllBtn}>
              <Text style={{ color: colors.accentText, fontSize: 12, fontWeight: '700' }}>All Alerts</Text>
              <ChevronRight size={14} color={colors.accentText} strokeWidth={2} />
            </Pressable>
          </View>
          {(dashboard?.upcoming_exams ?? []).length === 0 ? (
            <Card style={{ borderRadius: 18 }}>
              <Text style={{ color: colors.inkSecondary, fontSize: 12.5 }}>
                No upcoming exam dates published yet.
              </Text>
            </Card>
          ) : (
            dashboard?.upcoming_exams.map((exam) => (
              <Pressable
                key={exam.id}
                onPress={() => navigate('/C6' as Href)}
                style={[
                  styles.learningRow,
                  shadows.card,
                  {
                    backgroundColor: colors.glassFillStrong,
                    borderColor: colors.glassBorderSubtle,
                    borderTopColor: colors.glassHighlight,
                  },
                ]}
              >
                <View style={[styles.rowIconBadge, { backgroundColor: dark ? colors.dangerBg : 'rgba(220,38,38,0.10)' }]}>
                  <Calendar size={18} color={colors.crimson} strokeWidth={2} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={[styles.learningTitle, { color: colors.ink }]}>{exam.title}</Text>
                  {exam.subtitle ? (
                    <Text style={{ color: colors.inkSecondary, fontSize: 11.5 }}>{exam.subtitle}</Text>
                  ) : null}
                </View>
                {exam.exam_date ? (
                  <Text style={{ color: colors.accentText, fontSize: 11, fontWeight: '700', fontVariant: ['tabular-nums'] }}>
                    {exam.exam_date}
                  </Text>
                ) : null}
              </Pressable>
            ))
          )}
        </View>

        {/* Current Affairs */}
        <View style={{ gap: 10 }}>
          <Text style={[styles.sectionTitle, { color: colors.ink }]}>Current Affairs</Text>
          {(dashboard?.current_affairs ?? []).length === 0 ? (
            <Card style={{ borderRadius: 18 }}>
              <Text style={{ color: colors.inkSecondary, fontSize: 12.5 }}>
                No current affairs updates available right now.
              </Text>
            </Card>
          ) : (
            dashboard?.current_affairs.map((item) => (
              <Pressable
                key={item.id}
                onPress={() => setSelectedAffair(item)}
                style={[
                  styles.learningRow,
                  shadows.card,
                  {
                    backgroundColor: colors.glassFillStrong,
                    borderColor: colors.glassBorderSubtle,
                    borderTopColor: colors.glassHighlight,
                  },
                ]}
              >
                <View style={[styles.rowIconBadge, { backgroundColor: colors.secondaryBrandSoft }]}>
                  <Newspaper size={18} color={colors.secondaryBrand} strokeWidth={2} />
                </View>
                <View style={{ flex: 1, gap: 3 }}>
                  <Text style={{ color: colors.secondaryBrand, fontSize: 10.5, fontWeight: '700', letterSpacing: 0.4 }}>
                    {(item.category ?? 'CURRENT AFFAIRS').toUpperCase()}{' '}
                    {item.published_date ? `· ${item.published_date}` : ''}
                  </Text>
                  <Text style={[styles.learningTitle, { color: colors.ink }]}>{item.title}</Text>
                </View>
                <ChevronRight size={17} color={colors.slate500} strokeWidth={2} />
              </Pressable>
            ))
          )}
        </View>

        {communityEnabled ? (
          <Card style={{ gap: 10 }}>
            <Text style={[styles.sectionTitle, { color: colors.ink }]}>{t('dashboard.communityTitle')}</Text>
            <Text style={{ color: colors.inkSecondary, fontSize: 12.5 }}>
              {t('dashboard.communityPageSubtitle')}
            </Text>
            <PrimaryButton
              label={t('dashboard.joinDiscussion')}
              onPress={() => navigate('/community' as Href)}
            />
          </Card>
        ) : null}
        </View>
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
              backgroundColor: colors.surfaceSolid,
              borderRadius: radius.card,
              padding: spacing.xl,
              maxWidth: 460,
              width: '100%',
              alignSelf: 'center',
              gap: spacing.md,
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: colors.ink, fontSize: 16, fontWeight: '800' }}>
                {t('dashboard.notificationsTitle')}
              </Text>
              {unreadCount > 0 ? (
                <Pressable onPress={handleMarkAllRead}>
                  <Text style={{ color: colors.accentText, fontSize: 11.5, fontWeight: '700' }}>
                    {t('dashboard.markAllRead')}
                  </Text>
                </Pressable>
              ) : null}
            </View>

            {notificationsList.length === 0 ? (
              <EmptyState title="No notifications" description="You are all caught up." />
            ) : (
              notificationsList.map((n) => (
                <View
                  key={n.id}
                  style={{
                    borderRadius: radius.md,
                    backgroundColor: colors.slate100,
                    padding: spacing.md,
                    gap: 3,
                  }}
                >
                  <Text style={{ color: colors.ink, fontSize: 12.5, fontWeight: '700' }}>{n.title}</Text>
                  {n.body ? <Text style={{ color: colors.inkSecondary, fontSize: 11.5 }}>{n.body}</Text> : null}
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
              backgroundColor: colors.surfaceSolid,
              borderRadius: radius.card,
              padding: spacing.xl,
              maxWidth: 480,
              width: '100%',
              alignSelf: 'center',
              gap: spacing.sm,
            }}
          >
            {selectedAffair ? (
              <>
                <Text style={{ color: colors.accentText, fontSize: 11, fontWeight: '800' }}>
                  {selectedAffair.category ?? 'CURRENT AFFAIRS'}{' '}
                  {selectedAffair.published_date ? `• ${selectedAffair.published_date}` : ''}
                </Text>
                <Text style={{ color: colors.ink, fontSize: 16, fontWeight: '800', lineHeight: 22 }}>
                  {selectedAffair.title}
                </Text>
                {selectedAffair.summary ? (
                  <Text style={{ color: colors.inkSecondary, fontSize: 13, lineHeight: 20, marginTop: 4 }}>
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
    </GlassScreen>
  );
}

const styles = StyleSheet.create({
  scrollContent: { flexGrow: 1 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  headerIdentity: {
    flex: 1,
    minWidth: 0,
    gap: 5,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 0,
  },
  examPill: {
    alignSelf: 'flex-start',
    maxWidth: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  examPillText: {
    fontSize: 11,
    fontWeight: '700',
    flexShrink: 1,
  },
  studentName: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  iconBtn: {
    width: 42,
    height: 42,
    borderWidth: 1,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  avatarOuter: {
    borderRadius: 21,
    overflow: 'hidden',
  },
  avatarBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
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
    borderRadius: 24,
    padding: 18,
    gap: 16,
    overflow: 'hidden',
  },
  heroGlowOrb: {
    position: 'absolute',
    width: 170,
    height: 170,
    borderRadius: 85,
    top: -55,
    right: -45,
    backgroundColor: 'rgba(103,232,249,0.16)',
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  heroEyebrow: {
    color: 'rgba(224,231,255,0.88)',
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  heroMetric: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  heroMetricMuted: {
    color: 'rgba(224,231,255,0.82)',
    fontSize: 16,
    fontWeight: '700',
  },
  heroBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  heroPctText: {
    color: 'rgba(224,231,255,0.9)',
    fontSize: 11.5,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
  },
  streakText: {
    color: '#FEF3C7',
    fontSize: 12,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  heroCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
  },
  heroCtaText: {
    color: '#312E81',
    fontSize: 12,
    fontWeight: '800',
  },
  progressTrack: {
    height: 7,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.22)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#38BDF8',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 15.5,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  viewAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  learningRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 18,
    borderWidth: 1,
  },
  learningTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    lineHeight: 19,
  },
  rowIconBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniIconBadge: {
    width: 26,
    height: 26,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsRow: { flexDirection: 'row', gap: 10 },
  statTile: {
    flex: 1,
    alignItems: 'center',
    borderRadius: 20,
    paddingVertical: 14,
    paddingHorizontal: 8,
    gap: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
});
