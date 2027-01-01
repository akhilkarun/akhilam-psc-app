import type { Href } from 'expo-router';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { QUICK_ACCESS_ITEMS } from '../../data/dashboardData';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import { DashboardIcon } from './DashboardIcons';

export function QuickAccessGrid({ onNavigate }: { onNavigate: (route: Href) => void }) {
  const { width } = useWindowDimensions();
  const { dark, colors, interaction, shadows } = useAppTheme();
  const { t } = useTranslation();
  const itemBasis = width < 340 ? '48%' : '23.2%';

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.ink }]}>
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
              shadows.card,
              {
                flexBasis: itemBasis,
                backgroundColor: colors.glassFillStrong,
                borderColor: colors.glassBorderSubtle,
                borderTopColor: colors.glassHighlight,
                transform: [{ scale: pressed ? interaction.pressScale : 1 }],
              },
            ]}
          >
            <View
              style={[
                styles.iconWrap,
                {
                  backgroundColor: dark ? 'rgba(255,255,255,0.08)' : item.bgTint,
                },
              ]}
            >
              <DashboardIcon name={item.icon} color={item.tint} size={20} strokeWidth={2} />
            </View>
            <Text
              numberOfLines={2}
              style={[styles.tileTitle, { color: colors.ink }]}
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
    fontSize: 15.5,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
  },
  tile: {
    flexGrow: 0,
    borderRadius: 20,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 94,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 14,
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
