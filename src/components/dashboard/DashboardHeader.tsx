import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppLogo, LanguageToggle } from '../ui/AppPrimitives';
import { DASHBOARD_USER } from '../../data/dashboardData';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import { DashboardIcon } from './DashboardIcons';

export function DashboardHeader({
  unreadCount,
  onPressNotifications,
  onPressProfile,
}: {
  unreadCount: number;
  onPressNotifications: () => void;
  onPressProfile: () => void;
}) {
  const { dark, colors } = useAppTheme();
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.brandRow}>
          <AppLogo size={40} />
          <View style={styles.greetingWrap}>
            <Text numberOfLines={1} style={[styles.greeting, { color: dark ? colors.text : '#102A6B' }]}>
              {t('dashboard.greeting')}
            </Text>
            <Text numberOfLines={2} style={[styles.subtitle, { color: dark ? colors.secondary : '#5B6B84' }]}>
              {t('dashboard.greetingSubtitle')}
            </Text>
          </View>
        </View>

        <View style={styles.actionsRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('dashboard.notificationsTitle')}
            onPress={onPressNotifications}
            style={[
              styles.iconButton,
              {
                backgroundColor: dark ? colors.surface : '#FFFFFF',
                borderColor: dark ? colors.border : '#E2E8F0',
              },
            ]}
          >
            <DashboardIcon name="bell" color={dark ? colors.text : '#102A6B'} size={18} />
            {unreadCount > 0 ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{unreadCount}</Text>
              </View>
            ) : null}
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('dashboard.navProfile')}
            onPress={onPressProfile}
            style={styles.avatar}
          >
            <Text style={styles.avatarText}>{DASHBOARD_USER.initials}</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.langRow}>
        <LanguageToggle />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  greetingWrap: {
    flex: 1,
  },
  greeting: {
    fontSize: 16,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 11.5,
    marginTop: 2,
    lineHeight: 16,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: '#F97316',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#1B439B',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#EEF4FF',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  langRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
});
