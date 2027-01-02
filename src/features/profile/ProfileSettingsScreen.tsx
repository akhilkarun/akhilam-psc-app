import { type ComponentType, useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { type Href, useRouter } from 'expo-router';
import {
  BarChart3,
  Bell,
  Bookmark,
  ChevronRight,
  Crown,
  Download,
  Globe,
  History,
  LogOut,
  MessageCircle,
  Palette,
  ShieldAlert,
  Target,
} from 'lucide-react-native';
import { ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { useAppStore } from '../../store/appStore';
import { useOnboardingStore } from '../../store/onboardingStore';
import { useAuthStore } from '../../stores/authStore';
import { useNotificationStore } from '../../stores/notificationStore';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { authApiService } from '../auth/services/authApiService';
import { profileApiService, type UserProfileData } from './services/profileApiService';

type MenuRow = {
  id: string;
  label: string;
  subtitle?: string;
  icon: ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  tone?: 'default' | 'accent' | 'danger';
  swatches?: readonly string[];
  onPress: () => void;
};

type MenuSection = {
  id: string;
  title: string;
  rows: readonly MenuRow[];
};

export function ProfileSettingsScreen() {
  const router = useRouter();
  const { colors, definition, radius, spacing } = useAppTheme();
  const language = useAppStore((state) => state.language);
  const authUser = useAuthStore((state) => state.user);
  const isMl = language === 'ml';

  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const logoutInFlightRef = useRef(false);

  const performLogout = useCallback(async () => {
    if (logoutInFlightRef.current) return;
    logoutInFlightRef.current = true;
    setLoggingOut(true);
    try {
      await authApiService.logout('current').catch(() => undefined);
    } finally {
      useOnboardingStore.getState().resetOnboarding();
      useAppStore.getState().setOnboardingComplete(false);
      useNotificationStore.getState().reset();
      setLoggingOut(false);
      logoutInFlightRef.current = false;
      router.replace('/login' as Href);
    }
  }, [router]);

  const confirmLogout = useCallback(() => {
    if (logoutInFlightRef.current || loggingOut) return;
    const title = isMl ? 'ലോഗൗട്ട് ചെയ്യണോ?' : 'Log Out';
    const message = isMl
      ? 'നിങ്ങളുടെ അക്കൗണ്ടിൽ നിന്ന് ലോഗൗട്ട് ചെയ്യാൻ ഉറപ്പാണോ?'
      : 'Are you sure you want to log out of your account?';
    const cancelText = isMl ? 'റദ്ദാക്കുക' : 'Cancel';
    const confirmText = isMl ? 'ലോഗൗട്ട്' : 'Log Out';

    if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof window.confirm === 'function') {
      if (window.confirm(`${title}\n\n${message}`)) {
        performLogout().catch(() => undefined);
      }
      return;
    }

    Alert.alert(title, message, [
      { text: cancelText, style: 'cancel' },
      {
        text: confirmText,
        style: 'destructive',
        onPress: () => {
          performLogout().catch(() => undefined);
        },
      },
    ]);
  }, [isMl, loggingOut, performLogout]);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await profileApiService.fetchProfile();
      setProfile(data);
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load profile.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile().catch(() => undefined);
  }, [loadProfile]);

  if (loading && !profile && !authUser) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', backgroundColor: colors.canvas }}>
        <LoadingState message={isMl ? 'പ്രൊഫൈൽ ലോഡ് ചെയ്യുന്നു...' : 'Loading profile...'} />
      </View>
    );
  }

  if (error && !profile && !authUser) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.lg, backgroundColor: colors.canvas }}>
        <ErrorState
          title={isMl ? 'പ്രൊഫൈൽ ലഭ്യമല്ല' : 'Profile Unavailable'}
          message={error}
          onRetry={loadProfile}
        />
      </View>
    );
  }

  const displayName = profile?.name ?? authUser?.name ?? 'Student';
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || 'S';
  const contactOrQual = profile?.mobile ?? profile?.email ?? profile?.qualification?.toUpperCase();
  const subtitle =
    [contactOrQual, profile?.district].filter(Boolean).join(' · ') ||
    (profile?.is_guest ? 'Guest Account' : 'Verified Account');

  const sections: readonly MenuSection[] = [
    {
      id: 'learning',
      title: isMl ? 'പഠനം & പ്രകടനം' : 'Learning & Progress',
      rows: [
        {
          id: 'analytics',
          label: isMl ? 'പ്രകടന റിപ്പോർട്ട്' : 'Performance Analytics',
          subtitle: isMl ? 'കൃത്യത & മോക്ക് സ്കോർ പുരോഗതി' : 'Accuracy, score trend & weak topics',
          icon: BarChart3,
          onPress: () => router.push('/K1' as Href),
        },
        {
          id: 'goals',
          label: isMl ? 'പരീക്ഷാ ലക്ഷ്യങ്ങളും ദൈനംദിന ടാർഗെറ്റും' : 'Target Exams & Daily Goals',
          subtitle: profile?.goals?.daily_minutes ? `${profile.goals.daily_minutes} mins/day` : undefined,
          icon: Target,
          onPress: () => router.push('/profile/goals' as Href),
        },
        {
          id: 'bookmarks',
          label: isMl ? 'ബുക്ക്‌മാർക്കുകൾ' : 'Bookmarks',
          subtitle: isMl ? 'സൂക്ഷിച്ച നോട്ടുകളും ചോദ്യങ്ങളും' : 'Saved notes, audio & questions',
          icon: Bookmark,
          onPress: () => router.push('/bookmarks' as Href),
        },
        {
          id: 'history',
          label: isMl ? 'പഠന ചരിത്രം' : 'Learning History',
          subtitle: isMl ? 'ക്ലാസുകളും മോക്ക് ശ്രമങ്ങളും' : 'Recent videos, audio & exams',
          icon: History,
          onPress: () => router.push('/learning-history' as Href),
        },
        {
          id: 'downloads',
          label: isMl ? 'ഓഫ്‌ലൈൻ ഡൗൺലോഡുകൾ' : 'Offline Downloads & Sync',
          icon: Download,
          onPress: () => router.push('/E7' as Href),
        },
      ],
    },
    {
      id: 'settings',
      title: isMl ? 'ക്രമീകരണങ്ങൾ' : 'Settings',
      rows: [
        {
          id: 'appearance',
          label: isMl ? 'തീം & രൂപകൽപ്പന' : 'Appearance',
          subtitle: isMl ? definition.shortNameMl : definition.shortName,
          icon: Palette,
          swatches: [colors.primary, colors.secondaryBrand, colors.accent],
          onPress: () => router.push('/profile/appearance' as Href),
        },
        {
          id: 'preferences',
          label: isMl ? 'ഭാഷ, ഓഡിയോ & ഡൗൺലോഡ്' : 'Language, Audio & Downloads',
          icon: Globe,
          onPress: () => router.push('/profile/preferences' as Href),
        },
        {
          id: 'notifications',
          label: isMl ? 'നോട്ടിഫിക്കേഷൻ മുൻഗണനകൾ' : 'Notification Preferences',
          icon: Bell,
          onPress: () => router.push('/M9' as Href),
        },
      ],
    },
    {
      id: 'account',
      title: isMl ? 'അക്കൗണ്ട് & സഹായം' : 'Account & Support',
      rows: [
        {
          id: 'subscription',
          label: isMl ? 'അഖിലം പ്രോ സബ്സ്ക്രിപ്ഷൻ' : 'Akhilam Pro Membership',
          icon: Crown,
          tone: 'accent',
          onPress: () => router.push('/subscription/manage' as Href),
        },
        {
          id: 'help',
          label: isMl ? 'സഹായവും സപ്പോർട്ടും' : 'Help & Support',
          icon: MessageCircle,
          onPress: () => router.push('/L10' as Href),
        },
        {
          id: 'privacy',
          label: isMl ? 'സ്വകാര്യതയും അക്കൗണ്ട് ഡിലീഷനും' : 'Privacy & Account Deletion',
          icon: ShieldAlert,
          tone: 'danger',
          onPress: () => router.push('/profile/privacy' as Href),
        },
      ],
    },
  ];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.canvas }}
      contentContainerStyle={{
        padding: spacing.lg,
        paddingBottom: spacing.xxl,
        gap: spacing.xl,
      }}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={loadProfile} tintColor={colors.primary} />
      }
    >
      {/* Editorial Identity Header */}
      <View
        style={[
          styles.identityHeader,
          {
            backgroundColor: colors.primary,
            borderRadius: radius.lg,
          },
        ]}
      >
        <View
          style={[
            styles.avatar,
            { backgroundColor: 'rgba(255,255,255,0.18)', borderColor: 'rgba(255,255,255,0.28)', overflow: 'hidden' },
          ]}
        >
          {profile?.avatar_url ? (
            <Image
              source={{ uri: profile.avatar_url }}
              style={{ width: '100%', height: '100%' }}
              resizeMode="cover"
            />
          ) : (
            <Text style={styles.avatarText}>{initials}</Text>
          )}
        </View>
        <View style={{ flex: 1, gap: 3 }}>
          <Text numberOfLines={1} style={styles.heroName}>
            {displayName}
          </Text>
          <Text numberOfLines={1} style={styles.heroSub}>
            {subtitle}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isMl ? 'പ്രൊഫൈൽ എഡിറ്റ് ചെയ്യുക' : 'Edit profile'}
          onPress={() => router.push('/profile/edit' as Href)}
          style={({ pressed }) => [
            styles.editBtn,
            { borderRadius: radius.button, opacity: pressed ? 0.78 : 1 },
          ]}
        >
          <Text style={styles.editBtnText}>{isMl ? 'എഡിറ്റ്' : 'Edit'}</Text>
        </Pressable>
      </View>

      {/* Grouped Hairline Sections */}
      {sections.map((section) => (
        <View key={section.id} style={{ gap: 6 }}>
          <Text
            style={{
              color: colors.textMuted,
              fontSize: 11,
              fontWeight: '700',
              letterSpacing: 0.8,
              textTransform: 'uppercase',
              paddingHorizontal: 4,
            }}
          >
            {section.title}
          </Text>
          <View
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderWidth: 1,
              borderRadius: radius.lg,
              overflow: 'hidden',
            }}
          >
            {section.rows.map((row, idx) => {
              const IconComponent = row.icon;
              const isLast = idx === section.rows.length - 1;
              const iconColor =
                row.tone === 'danger'
                  ? colors.danger
                  : row.tone === 'accent'
                    ? colors.accent
                    : colors.primary;
              const iconBg =
                row.tone === 'danger'
                  ? colors.dangerBg
                  : row.tone === 'accent'
                    ? colors.accentSoft
                    : colors.primarySoft;
              const labelColor = row.tone === 'danger' ? colors.danger : colors.text;

              return (
                <Pressable
                  key={row.id}
                  accessibilityRole="button"
                  accessibilityLabel={row.label}
                  onPress={row.onPress}
                  style={({ pressed }) => [
                    styles.menuRow,
                    !isLast && {
                      borderBottomWidth: StyleSheet.hairlineWidth,
                      borderBottomColor: colors.divider,
                    },
                    { backgroundColor: pressed ? colors.surfaceSubtle : 'transparent' },
                  ]}
                >
                  <View style={[styles.iconBox, { backgroundColor: iconBg, borderRadius: radius.md }]}>
                    <IconComponent size={18} color={iconColor} strokeWidth={1.9} />
                  </View>
                  <View style={{ flex: 1, gap: 1 }}>
                    <Text style={{ color: labelColor, fontSize: 14.5, fontWeight: '600' }}>
                      {row.label}
                    </Text>
                    {row.subtitle ? (
                      <Text style={{ color: colors.secondary, fontSize: 12 }}>
                        {row.subtitle}
                      </Text>
                    ) : null}
                  </View>
                  {row.swatches ? (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      {row.swatches.map((hex) => (
                        <View
                          key={hex}
                          style={{
                            width: 11,
                            height: 11,
                            borderRadius: 6,
                            backgroundColor: hex,
                            borderWidth: 1,
                            borderColor: colors.border,
                          }}
                        />
                      ))}
                    </View>
                  ) : null}
                  <ChevronRight
                    size={18}
                    color={row.tone === 'danger' ? colors.danger : colors.textMuted}
                    strokeWidth={1.8}
                  />
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}

      {/* Restrained Logout Action */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={isMl ? 'ലോഗൗട്ട്' : 'Log out'}
        disabled={loggingOut}
        onPress={confirmLogout}
        style={({ pressed }) => [
          styles.logoutBtn,
          {
            borderColor: colors.dangerBorder,
            backgroundColor: pressed ? colors.dangerBg : colors.surface,
            borderRadius: radius.md,
          },
        ]}
      >
        {loggingOut ? (
          <ActivityIndicator size="small" color={colors.danger} />
        ) : (
          <LogOut size={17} color={colors.danger} strokeWidth={2} />
        )}
        <Text style={{ color: colors.danger, fontSize: 14.5, fontWeight: '700' }}>
          {loggingOut
            ? isMl
              ? 'ലോഗൗട്ട് ചെയ്യുന്നു...'
              : 'Logging out...'
            : isMl
              ? 'ലോഗൗട്ട്'
              : 'Log Out'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  identityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
  },
  heroName: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  heroSub: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 12.5,
  },
  editBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.32)',
  },
  editBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '700',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    minHeight: 54,
  },
  iconBox: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 48,
    borderWidth: 1,
  },
});
