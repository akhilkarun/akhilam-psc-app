import type { Href } from 'expo-router';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { QUICK_ACCESS_ITEMS } from '../../data/dashboardData';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import { DashboardIcon } from './DashboardIcons';

export function QuickAccessGrid({ onNavigate }: { onNavigate: (route: Href) => void }) {
  const { width } = useWindowDimensions();
  const { dark, colors } = useAppTheme();
  const { t } = useTranslation();
  const columns = width >= 600 ? 4 : 4;
  const itemBasis = columns === 4 ? '23%' : '48%';

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: dark ? colors.text : '#102A6B' }]}>
        {t('dashboard.quickAccessTitle')}
      </Text>

      <View style={styles.grid}>
        {QUICK_ACCESS_ITEMS.map((item) => (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            accessibilityLabel={t(item.titleKey)}
            onPress={() => onNavigate(item.route)}
            style={({ pressed }) => [
              styles.tile,
              {
                flexBasis: itemBasis,
                backgroundColor: dark ? colors.surface : '#FFFFFF',
                borderColor: dark ? colors.border : '#E2E8F0',
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <View
              style={[
                styles.iconWrap,
                { backgroundColor: dark ? colors.slate100 : item.bgTint },
              ]}
            >
              <DashboardIcon name={item.icon} color={item.tint} size={20} />
            </View>
            <Text
              numberOfLines={2}
              style={[styles.tileTitle, { color: dark ? colors.text : '#152746' }]}
            >
              {t(item.titleKey)}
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
  },
  tile: {
    flexGrow: 0,
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 92,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileTitle: {
    fontSize: 10.5,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 14,
  },
});
