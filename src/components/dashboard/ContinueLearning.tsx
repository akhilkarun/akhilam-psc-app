import type { Href } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { CONTINUE_LEARNING_ITEMS } from '../../data/dashboardData';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';

export function ContinueLearning({
  onNavigate,
  onViewAll,
}: {
  onNavigate: (route: Href) => void;
  onViewAll: () => void;
}) {
  const { dark, colors } = useAppTheme();
  const { t } = useTranslation();

  return (
    <View style={styles.section}>
      <View style={styles.headerRow}>
        <Text style={[styles.sectionTitle, { color: dark ? colors.text : '#102A6B' }]}>
          {t('dashboard.continueSectionTitle')}
        </Text>
        <Pressable accessibilityRole="link" onPress={onViewAll}>
          <Text style={[styles.viewAll, { color: dark ? colors.cobalt : '#1B439B' }]}>
            {t('dashboard.viewAll')} →
          </Text>
        </Pressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollRow}
      >
        {CONTINUE_LEARNING_ITEMS.map((lesson) => (
          <View
            key={lesson.id}
            style={[
              styles.card,
              {
                backgroundColor: dark ? colors.surface : '#FFFFFF',
                borderColor: dark ? colors.border : '#E2E8F0',
                borderTopColor: lesson.accentColor,
              },
            ]}
          >
            <Text style={[styles.courseLabel, { color: lesson.accentColor }]}>
              {t(lesson.courseKey)}
            </Text>
            <Text style={[styles.title, { color: dark ? colors.text : '#102A6B' }]}>
              {t(lesson.titleKey)}
            </Text>
            <Text numberOfLines={1} style={[styles.chapter, { color: dark ? colors.secondary : '#5B6B84' }]}>
              {t(lesson.chapterKey)}
            </Text>

            <View style={styles.metaRow}>
              <Text style={[styles.metaText, { color: dark ? colors.secondary : '#5B6B84' }]}>
                {lesson.durationMinutes} {t('dashboard.minutesUnit')}
              </Text>
              <Text style={[styles.progressPercent, { color: lesson.accentColor }]}>
                {lesson.progress}%
              </Text>
            </View>

            <View style={[styles.track, { backgroundColor: dark ? colors.slate100 : '#EEF4FF' }]}>
              <View
                style={[
                  styles.fill,
                  { width: `${lesson.progress}%`, backgroundColor: lesson.accentColor },
                ]}
              />
            </View>

            <Pressable
              accessibilityRole="button"
              onPress={() => onNavigate(lesson.route)}
              style={({ pressed }) => [
                styles.continueBtn,
                { backgroundColor: lesson.accentColor, opacity: pressed ? 0.86 : 1 },
              ]}
            >
              <Text style={styles.continueBtnText}>{t('dashboard.continueBtn')}</Text>
            </Pressable>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 10,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  viewAll: {
    fontSize: 12,
    fontWeight: '700',
  },
  scrollRow: {
    gap: 12,
    paddingRight: 4,
  },
  card: {
    width: 238,
    borderRadius: 16,
    borderWidth: 1,
    borderTopWidth: 4,
    padding: 14,
    gap: 6,
  },
  courseLabel: {
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 14.5,
    fontWeight: '800',
  },
  chapter: {
    fontSize: 12,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  metaText: {
    fontSize: 11,
    fontWeight: '600',
  },
  progressPercent: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  track: {
    height: 6,
    borderRadius: 999,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 999,
  },
  continueBtn: {
    minHeight: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  continueBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
});
