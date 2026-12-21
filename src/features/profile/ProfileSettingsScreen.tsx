import { type ComponentType, useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { type Href, useRouter } from 'expo-router';
import {
  Bell,
  ChevronRight,
  Crown,
  Download,
  Globe,
  LogOut,
  MessageCircle,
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
  iconColor: string;
  iconBg: string;
  textColor?: string;
  chevronColor?: string;
  onPress: () => void;
};

export function ProfileSettingsScreen() {
  const router = useRouter();
  const { dark, colors, spacing } = useAppTheme();
  const language = useAppStore((state) => state.language);
  const authUser = useAuthStore((state) => state.user);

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
    const title = language === 'ml' ? 'ലോഗൗട്ട് ചെയ്യണോ?' : 'Log Out';
    const message =
      language === 'ml'
        ? 'നിങ്ങളുടെ അക്കൗണ്ടിൽ നിന്ന് ലോഗൗട്ട് ചെയ്യാൻ ഉറപ്പാണോ?'
        : 'Are you sure you want to log out of your account?';
    const cancelText = language === 'ml' ? 'റദ്ദാക്കുക' : 'Cancel';
    const confirmText = language === 'ml' ? 'ലോഗൗട്ട്' : 'Log Out';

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
  }, [language, loggingOut, performLogout]);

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
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <LoadingState message="Loading profile..." />
      </View>
    );
  }

  if (error && !profile && !authUser) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <ErrorState title="Profile Unavailable" message={error} onRetry={loadProfile} />
      </View>
    );
  }

  const displayName = profile?.name ?? authUser?.name ?? 'Student';
  const contactOrQual = profile?.mobile ?? profile?.email ?? profile?.qualification?.toUpperCase();
  const subtitle =
    [contactOrQual, profile?.district].filter(Boolean).join(' • ') ||
    (profile?.is_guest ? 'Guest Account' : 'Verified Account');

  const rows: readonly MenuRow[] = [
    {
      id: 'goals',
      label: language === 'ml' ? 'പരീക്ഷാ ലക്ഷ്യങ്ങളും ദൈനംദിന ടാർഗെറ്റും' : 'Target Exams & Daily Goals',
      subtitle: profile?.goals?.daily_minutes ? `${profile.goals.daily_minutes} mins/day` : undefined,
      icon: Target,
      iconColor: '#E11D48',
      iconBg: dark ? '#3B0D19' : '#FFF1F2',
      onPress: () => router.push('/profile/goals' as Href),
    },
    {
      id: 'preferences',
      label: language === 'ml' ? 'ഭാഷ, ഓഡിയോ & തീം' : 'Language, Audio & Theme',
      icon: Globe,
      iconColor: '#0284C7',
      iconBg: dark ? '#0C2D48' : '#E0F2FE',
      onPress: () => router.push('/profile/preferences' as Href),
    },
    {
      id: 'subscription',
      label: language === 'ml' ? 'അഖിലം പ്രോ സബ്സ്ക്രിപ്ഷൻ' : 'Akhilam Pro Subscription',
      icon: Crown,
      iconColor: '#EA580C',
      iconBg: dark ? '#431407' : '#FFF7ED',
      textColor: dark ? '#FB923C' : '#EA580C',
      chevronColor: dark ? '#FB923C' : '#EA580C',
      onPress: () => router.push('/subscription/manage' as Href),
    },
    {
      id: 'downloads',
      label: language === 'ml' ? 'ഓഫ്‌ലൈൻ ഡൗൺലോഡുകളും സിങ്കും' : 'Offline Downloads & Sync',
      icon: Download,
      iconColor: '#4F46E5',
      iconBg: dark ? '#1E1B4B' : '#EEF2FF',
      onPress: () => router.push('/E7' as Href),
    },
    {
      id: 'notifications',
      label: language === 'ml' ? 'നോട്ടിഫിക്കേഷൻ മുൻഗണനകൾ' : 'Notification Preferences',
      icon: Bell,
      iconColor: '#D97706',
      iconBg: dark ? '#451A03' : '#FFFBEB',
      onPress: () => router.push('/M9' as Href),
    },
    {
      id: 'help',
      label: language === 'ml' ? 'സഹായവും സപ്പോർട്ടും' : 'Help & Support',
      icon: MessageCircle,
      iconColor: '#7C3AED',
      iconBg: dark ? '#2E1065' : '#F5F3FF',
      onPress: () => router.push('/L10' as Href),
    },
    {
      id: 'privacy',
      label: language === 'ml' ? 'സ്വകാര്യതയും അക്കൗണ്ട് ഡിലീഷനും' : 'Privacy & Account Deletion',
      icon: ShieldAlert,
      iconColor: '#DC2626',
      iconBg: dark ? '#450A0A' : '#FEF2F2',
      textColor: dark ? '#F87171' : '#DC2626',
      chevronColor: dark ? '#F87171' : '#DC2626',
      onPress: () => router.push('/profile/privacy' as Href),
    },
  ];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: dark ? colors.canvas : '#F7F9FC' }}
      contentContainerStyle={{ padding: spacing.md, gap: 14, flexGrow: 1 }}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={loadProfile} />}
    >
      <LinearGradient
        colors={['#17105F', '#231987']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.heroCard}
      >
        <View style={{ flex: 1, gap: 4 }}>
          <Text numberOfLines={1} style={styles.heroName}>
            {displayName}
          </Text>
          <Text numberOfLines={1} style={styles.heroSub}>
            {subtitle}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Edit profile"
          onPress={() => router.push('/profile/edit' as Href)}
          style={({ pressed }) => [styles.editBtn, { opacity: pressed ? 0.78 : 1 }]}
        >
          <Text style={styles.editBtnText}>{language === 'ml' ? 'എഡിറ്റ്' : 'Edit'}</Text>
        </Pressable>
      </LinearGradient>

      <View
        style={[
          styles.menuCard,
          {
            backgroundColor: dark ? colors.surface : '#FFFFFF',
            borderColor: dark ? colors.border : '#DCE3EC',
          },
        ]}
      >
        {rows.map((row, idx) => {
          const IconComponent = row.icon;
          const isLast = idx === rows.length - 1;
          return (
            <Pressable
              key={row.id}
              accessibilityRole="button"
              onPress={row.onPress}
              style={({ pressed }) => [
                styles.menuRow,
                !isLast && {
                  borderBottomWidth: StyleSheet.hairlineWidth,
                  borderBottomColor: dark ? colors.border : '#E2E8F0',
                },
                pressed && { backgroundColor: dark ? colors.slate100 : '#F8FAFC' },
              ]}
            >
              <View style={[styles.iconBadge, { backgroundColor: row.iconBg }]}>
                <IconComponent size={17} color={row.iconColor} strokeWidth={2.2} />
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  numberOfLines={1}
                  style={{
                    color: row.textColor ?? colors.text,
                    fontSize: 13,
                    fontWeight: '700',
                  }}
                >
                  {row.label}
                </Text>
                {row.subtitle ? (
                  <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 1 }}>{row.subtitle}</Text>
                ) : null}
              </View>
              <ChevronRight size={16} color={row.chevronColor ?? colors.secondary} strokeWidth={2.2} />
            </Pressable>
          );
        })}
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={language === 'ml' ? 'ലോഗൗട്ട്' : 'Log Out'}
        accessibilityState={{ disabled: loggingOut }}
        disabled={loggingOut}
        onPress={confirmLogout}
        style={({ pressed }) => [
          styles.logoutButton,
          {
            backgroundColor: dark ? '#2A0F14' : '#FEF2F2',
            borderColor: dark ? '#7F1D1D' : '#FECACA',
            opacity: loggingOut ? 0.65 : pressed ? 0.85 : 1,
          },
        ]}
      >
        <View style={[styles.iconBadge, { backgroundColor: dark ? '#450A0A' : '#FEE2E2' }]}>
          {loggingOut ? (
            <ActivityIndicator size="small" color={dark ? '#F87171' : '#DC2626'} />
          ) : (
            <LogOut size={17} color={dark ? '#F87171' : '#DC2626'} strokeWidth={2.2} />
          )}
        </View>
        <Text style={{ flex: 1, color: dark ? '#F87171' : '#DC2626', fontSize: 13, fontWeight: '800' }}>
          {loggingOut
            ? language === 'ml'
              ? 'ലോഗൗട്ട് ചെയ്യുന്നു...'
              : 'Logging out...'
            : language === 'ml'
              ? 'ലോഗൗട്ട്'
              : 'Log Out'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    borderRadius: 18,
    paddingHorizontal: 18,
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  heroName: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  heroSub: {
    color: '#08B9C6',
    fontSize: 12,
    fontWeight: '600',
  },
  editBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  editBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  menuCard: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 12,
  },
  iconBadge: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutButton: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
});
