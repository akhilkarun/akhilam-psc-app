import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PREPARATION_SUMMARY } from '../../data/dashboardData';
import { useTranslation } from '../../i18n';
import { DashboardIcon } from './DashboardIcons';

export function PreparationCard({ onContinue }: { onContinue: () => void }) {
  const { t } = useTranslation();

  return (
    <LinearGradient
      colors={['#102A6B', '#1B439B', '#2563EB']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.card}
    >
      <View pointerEvents="none" style={styles.decorOrb} />

      <View style={styles.topRow}>
        <View style={styles.copyWrap}>
          <Text style={styles.title}>{t('dashboard.prepTitle')}</Text>
          <Text style={styles.subtitle}>{t('dashboard.prepSubtitle')}</Text>
        </View>
        <View style={styles.iconPill}>
          <DashboardIcon name="cap" color="#FBBF24" size={24} />
        </View>
      </View>

      <View style={styles.progressSection}>
        <View style={styles.progressMeta}>
          <Text style={styles.lessonsText}>{t('dashboard.prepLessonsCompleted')}</Text>
          <Text style={styles.percentText}>{PREPARATION_SUMMARY.progressPercent}%</Text>
        </View>
        <View style={styles.track}>
          <View
            style={[
              styles.fill,
              { width: `${PREPARATION_SUMMARY.progressPercent}%` },
            ]}
          />
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('dashboard.continueLearning')}
        onPress={onContinue}
        style={({ pressed }) => [styles.cta, { opacity: pressed ? 0.88 : 1 }]}
      >
        <Text style={styles.ctaText}>{t('dashboard.continueLearning')} →</Text>
      </Pressable>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: 18,
    gap: 14,
    overflow: 'hidden',
    shadowColor: '#102A6B',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
    elevation: 4,
  },
  decorOrb: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    top: -45,
    right: -35,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  copyWrap: {
    flex: 1,
    gap: 4,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
    lineHeight: 23,
  },
  subtitle: {
    color: '#DBEAFE',
    fontSize: 12,
    lineHeight: 17,
  },
  iconPill: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressSection: {
    gap: 7,
  },
  progressMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lessonsText: {
    color: '#E0E7FF',
    fontSize: 11.5,
    fontWeight: '600',
  },
  percentText: {
    color: '#FCD34D',
    fontSize: 13,
    fontWeight: '900',
  },
  track: {
    height: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#F59E0B',
  },
  cta: {
    minHeight: 44,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  ctaText: {
    color: '#102A6B',
    fontSize: 13,
    fontWeight: '800',
  },
});
