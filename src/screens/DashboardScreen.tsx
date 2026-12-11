import { useCallback, useState } from 'react';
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
import { CommunityPreview } from '../components/dashboard/CommunityPreview';
import { ContinueLearning } from '../components/dashboard/ContinueLearning';
import { CurrentAffairs } from '../components/dashboard/CurrentAffairs';
import { DailyQuizCard } from '../components/dashboard/DailyQuizCard';
import { DashboardHeader } from '../components/dashboard/DashboardHeader';
import { LearningStatistics } from '../components/dashboard/LearningStatistics';
import { PreparationCard } from '../components/dashboard/PreparationCard';
import { QuickAccessGrid } from '../components/dashboard/QuickAccessGrid';
import { UpcomingExams } from '../components/dashboard/UpcomingExams';
import { PrimaryButton } from '../components/ui/AppPrimitives';
import {
  DAILY_QUIZ_INFO,
  DASHBOARD_USER,
  PREPARATION_SUMMARY,
  UPCOMING_EXAMS,
} from '../data/dashboardData';
import { useTranslation } from '../i18n';
import { useAppTheme } from '../theme';
import type { CurrentAffairItem } from '../types/dashboard';

export function DashboardScreen() {
  const router = useRouter();
  const { dark, colors, radius, spacing } = useAppTheme();
  const { t } = useTranslation();

  const [refreshing, setRefreshing] = useState(false);
  const [unreadCount, setUnreadCount] = useState<number>(DASHBOARD_USER.unreadNotifications);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [selectedAffair, setSelectedAffair] = useState<CurrentAffairItem | null>(null);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 650);
  }, []);

  const navigate = useCallback(
    (route: Href) => {
      router.push(route);
    },
    [router],
  );

  return (
    <View style={[styles.root, { backgroundColor: dark ? colors.canvas : '#F4F7FC' }]}>
      <StatusBar style={dark ? 'light' : 'dark'} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { padding: spacing.md, gap: 18, paddingBottom: 28 },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#1B439B"
            colors={['#1B439B']}
          />
        }
      >
        <DashboardHeader
          unreadCount={unreadCount}
          onPressNotifications={() => setNotificationsOpen(true)}
          onPressProfile={() => navigate('/L1' as Href)}
        />

        <PreparationCard onContinue={() => navigate(PREPARATION_SUMMARY.route)} />

        <QuickAccessGrid onNavigate={navigate} />

        <ContinueLearning
          onNavigate={navigate}
          onViewAll={() => navigate('/D7' as Href)}
        />

        <DailyQuizCard onStartQuiz={() => navigate(DAILY_QUIZ_INFO.route)} />

        <UpcomingExams onNavigate={navigate} />

        <LearningStatistics />

        <CurrentAffairs onReadMore={(item) => setSelectedAffair(item)} />

        <CommunityPreview onJoinDiscussion={() => navigate('/community' as Href)} />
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
                <Pressable onPress={() => setUnreadCount(0)}>
                  <Text style={{ color: '#1B439B', fontSize: 11, fontWeight: '700' }}>
                    {t('dashboard.markAllRead')}
                  </Text>
                </Pressable>
              ) : null}
            </View>

            {UPCOMING_EXAMS.map((exam) => (
              <View
                key={exam.id}
                style={{
                  borderRadius: radius.md,
                  backgroundColor: dark ? colors.slate100 : '#F4F7FC',
                  padding: spacing.md,
                  gap: 3,
                }}
              >
                <Text style={{ color: '#1B439B', fontSize: 10, fontWeight: '800' }}>
                  {t(exam.categoryKey)} • {t(exam.dateKey)}
                </Text>
                <Text style={{ color: colors.text, fontSize: 12.5, fontWeight: '700' }}>
                  {t(exam.titleKey)}
                </Text>
              </View>
            ))}

            <PrimaryButton label={t('common.close')} onPress={() => setNotificationsOpen(false)} />
          </Pressable>
        </Pressable>
      </Modal>

      {/* Current Affairs Read More Modal */}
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
                  {t(selectedAffair.categoryKey)} • {t(selectedAffair.dateKey)}
                </Text>
                <Text style={{ color: colors.text, fontSize: 16, fontWeight: '800', lineHeight: 22 }}>
                  {t(selectedAffair.headlineKey)}
                </Text>
                <Text style={{ color: colors.secondary, fontSize: 13, lineHeight: 20, marginTop: 4 }}>
                  {t(selectedAffair.summaryKey)}
                </Text>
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
  root: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
});
