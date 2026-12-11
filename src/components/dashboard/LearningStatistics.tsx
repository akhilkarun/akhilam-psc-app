import { StyleSheet, Text, View } from 'react-native';
import { LEARNING_STATISTICS } from '../../data/dashboardData';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import { DashboardIcon } from './DashboardIcons';

export function LearningStatistics() {
  const { dark, colors } = useAppTheme();
  const { t } = useTranslation();

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: dark ? colors.text : '#102A6B' }]}>
        {t('dashboard.statsTitle')}
      </Text>

      <View style={styles.grid}>
        {LEARNING_STATISTICS.map((stat) => (
          <View
            key={stat.id}
            style={[
              styles.card,
              {
                backgroundColor: dark ? colors.surface : '#FFFFFF',
                borderColor: dark ? colors.border : '#E2E8F0',
              },
            ]}
          >
            <View
              style={[
                styles.iconWrap,
                { backgroundColor: dark ? colors.slate100 : stat.bgTint },
              ]}
            >
              <DashboardIcon name={stat.icon} color={stat.tint} size={18} />
            </View>
            <View style={styles.textWrap}>
              <Text style={[styles.value, { color: dark ? colors.text : '#102A6B' }]}>
                {t(stat.valueKey)}
              </Text>
              <Text numberOfLines={2} style={[styles.label, { color: dark ? colors.secondary : '#5B6B84' }]}>
                {t(stat.labelKey)}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 10,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
  },
  card: {
    flexBasis: '48.5%',
    borderRadius: 16,
    borderWidth: 1,
    padding: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    flex: 1,
  },
  value: {
    fontSize: 15,
    fontWeight: '900',
  },
  label: {
    fontSize: 10.5,
    marginTop: 2,
    lineHeight: 14,
  },
});
