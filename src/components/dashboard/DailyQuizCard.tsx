import { Pressable, StyleSheet, Text, View } from 'react-native';
import { DAILY_QUIZ_INFO } from '../../data/dashboardData';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import { DashboardIcon } from './DashboardIcons';

export function DailyQuizCard({ onStartQuiz }: { onStartQuiz: () => void }) {
  const { dark, colors } = useAppTheme();
  const { t } = useTranslation();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: dark ? colors.surface : '#FFF7ED',
          borderColor: dark ? colors.border : '#FED7AA',
        },
      ]}
    >
      <View style={styles.topRow}>
        <View style={styles.leftCol}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{t('dashboard.dailyChallengeBadge')}</Text>
          </View>
          <Text style={[styles.title, { color: dark ? colors.text : '#102A6B' }]}>
            {t('dashboard.dailyChallengeTitle')} • {t(DAILY_QUIZ_INFO.topicKey)}
          </Text>
          <Text style={[styles.meta, { color: dark ? colors.secondary : '#5B6B84' }]}>
            {t(DAILY_QUIZ_INFO.questionsCountKey)} • {t(DAILY_QUIZ_INFO.durationKey)} •{' '}
            <Text style={{ color: '#D97706', fontWeight: '800' }}>{t(DAILY_QUIZ_INFO.rewardKey)}</Text>
          </Text>
        </View>

        <View style={styles.iconCircle}>
          <DashboardIcon name="zap" color="#EA580C" size={22} />
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('dashboard.startQuiz')}
        onPress={onStartQuiz}
        style={({ pressed }) => [styles.cta, { opacity: pressed ? 0.86 : 1 }]}
      >
        <Text style={styles.ctaText}>{t('dashboard.startQuiz')} →</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  leftCol: {
    flex: 1,
    gap: 5,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: '#F97316',
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  title: {
    fontSize: 15,
    fontWeight: '800',
    marginTop: 2,
  },
  meta: {
    fontSize: 11.5,
    lineHeight: 16,
  },
  iconCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#FFEDD5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cta: {
    minHeight: 44,
    borderRadius: 12,
    backgroundColor: '#F97316',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
});
