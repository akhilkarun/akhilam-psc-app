import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CURRENT_AFFAIRS_ITEMS } from '../../data/dashboardData';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import type { CurrentAffairItem } from '../../types/dashboard';

export function CurrentAffairs({
  onReadMore,
}: {
  onReadMore: (item: CurrentAffairItem) => void;
}) {
  const { dark, colors } = useAppTheme();
  const { t } = useTranslation();

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: dark ? colors.text : '#102A6B' }]}>
        {t('dashboard.currentAffairsTitle')}
      </Text>

      <View style={styles.list}>
        {CURRENT_AFFAIRS_ITEMS.map((item) => (
          <View
            key={item.id}
            style={[
              styles.card,
              {
                backgroundColor: dark ? colors.surface : '#FFFFFF',
                borderColor: dark ? colors.border : '#E2E8F0',
              },
            ]}
          >
            <View style={styles.metaRow}>
              <View style={[styles.badge, { backgroundColor: dark ? colors.slate100 : '#EEF4FF' }]}>
                <Text style={[styles.badgeText, { color: dark ? colors.cobalt : '#1B439B' }]}>
                  {t(item.categoryKey)}
                </Text>
              </View>
              <Text style={[styles.date, { color: dark ? colors.secondary : '#5B6B84' }]}>
                {t(item.dateKey)}
              </Text>
            </View>

            <Text style={[styles.headline, { color: dark ? colors.text : '#152746' }]}>
              {t(item.headlineKey)}
            </Text>
            <Text style={[styles.summary, { color: dark ? colors.secondary : '#5B6B84' }]}>
              {t(item.summaryKey)}
            </Text>

            <Pressable
              accessibilityRole="button"
              onPress={() => onReadMore(item)}
              style={styles.readMoreBtn}
            >
              <Text style={[styles.readMoreText, { color: dark ? colors.cobalt : '#1B439B' }]}>
                {t('dashboard.readMore')} →
              </Text>
            </Pressable>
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
  list: {
    gap: 10,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  date: {
    fontSize: 10.5,
    fontWeight: '600',
  },
  headline: {
    fontSize: 13.5,
    fontWeight: '800',
    lineHeight: 19,
  },
  summary: {
    fontSize: 11.5,
    lineHeight: 17,
  },
  readMoreBtn: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
    marginTop: 2,
  },
  readMoreText: {
    fontSize: 12,
    fontWeight: '800',
  },
});
