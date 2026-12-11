import type { Href } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { UPCOMING_EXAMS } from '../../data/dashboardData';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';

export function UpcomingExams({ onNavigate }: { onNavigate: (route: Href) => void }) {
  const { dark, colors } = useAppTheme();
  const { t } = useTranslation();

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: dark ? colors.text : '#102A6B' }]}>
        {t('dashboard.upcomingExamsTitle')}
      </Text>

      <View style={styles.list}>
        {UPCOMING_EXAMS.map((exam) => (
          <Pressable
            key={exam.id}
            accessibilityRole="button"
            onPress={() => onNavigate(exam.route)}
            style={({ pressed }) => [
              styles.card,
              {
                backgroundColor: dark ? colors.surface : '#FFFFFF',
                borderColor: dark ? colors.border : '#E2E8F0',
                borderLeftColor: exam.urgent ? '#F97316' : '#1B439B',
                opacity: pressed ? 0.86 : 1,
              },
            ]}
          >
            <View style={styles.topRow}>
              <View
                style={[
                  styles.categoryBadge,
                  { backgroundColor: dark ? colors.slate100 : exam.urgent ? '#FFF7ED' : '#EEF4FF' },
                ]}
              >
                <Text
                  style={[
                    styles.categoryText,
                    { color: exam.urgent ? '#EA580C' : '#1B439B' },
                  ]}
                >
                  {t(exam.categoryKey)}
                </Text>
              </View>
              <Text
                style={[
                  styles.dateText,
                  { color: exam.urgent ? '#EA580C' : dark ? colors.secondary : '#5B6B84' },
                ]}
              >
                {t(exam.dateKey)}
              </Text>
            </View>

            <Text style={[styles.examTitle, { color: dark ? colors.text : '#152746' }]}>
              {t(exam.titleKey)}
            </Text>
          </Pressable>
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
  list: {
    gap: 8,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    borderLeftWidth: 4,
    padding: 13,
    gap: 6,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryBadge: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  categoryText: {
    fontSize: 10,
    fontWeight: '800',
  },
  dateText: {
    fontSize: 11,
    fontWeight: '700',
  },
  examTitle: {
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 18,
  },
});
