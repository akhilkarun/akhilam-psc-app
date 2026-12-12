import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { Card } from '../../components/ui/AppPrimitives';
import { useAppStore } from '../../store/appStore';
import { useAuthStore } from '../../stores/authStore';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { profileApiService, type UserProfileData } from './services/profileApiService';

export function ProfileSettingsScreen() {
  const router = useRouter();
  const { colors, spacing } = useAppTheme();
  const language = useAppStore((state) => state.language);
  const setLanguage = useAppStore((state) => state.setLanguage);
  const dark = useAppStore((state) => state.dark);
  const toggleTheme = useAppStore((state) => state.toggleTheme);
  const authUser = useAuthStore((state) => state.user);

  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  const handleLanguageToggle = async () => {
    const next = language === 'ml' ? 'en' : 'ml';
    setLanguage(next);
    profileApiService.updatePreferences({ language: next }).catch(() => undefined);
  };

  const handleThemeToggle = () => {
    const nextTheme = dark ? 'light' : 'dark';
    toggleTheme();
    profileApiService.updatePreferences({ theme: nextTheme }).catch(() => undefined);
  };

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
  const initials = displayName.slice(0, 2).toUpperCase();
  const subtitle = [profile?.qualification?.toUpperCase(), profile?.district].filter(Boolean).join(' • ') || (profile?.is_guest ? 'Guest Account' : 'Verified Account');

  const rows: readonly { label: string; value: string; onPress?: () => void }[] = [
    {
      label: 'Language Preference',
      value: language === 'ml' ? 'മലയാളം' : 'English',
      onPress: handleLanguageToggle,
    },
    {
      label: 'Theme',
      value: dark ? 'Dark' : 'Light',
      onPress: handleThemeToggle,
    },
    {
      label: 'Daily Study Goal',
      value: profile?.goals?.daily_minutes ? `${profile.goals.daily_minutes} mins/day` : 'Not set',
      onPress: () => router.push('/onboarding/goals' as Href),
    },
    {
      label: 'Help & Account',
      value: 'Manage account & privacy',
      onPress: () => router.push('/L10' as Href),
    },
  ];

  return (
    <ScrollView
      contentContainerStyle={{ padding: spacing.md, gap: 10, flexGrow: 1 }}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={loadProfile} />}
    >
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View
          style={{
            width: 58,
            height: 58,
            borderRadius: 29,
            backgroundColor: colors.primary,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ color: colors.onPrimary, fontSize: 18, fontWeight: '900' }}>{initials}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: colors.text, fontSize: 14, fontWeight: '900' }}>{displayName}</Text>
          <Text style={{ color: colors.secondary, fontSize: 11, marginTop: 3 }}>{subtitle}</Text>
        </View>
      </Card>

      {rows.map((row) => (
        <Pressable key={row.label} accessibilityRole="button" onPress={row.onPress}>
          <Card style={{ flexDirection: 'row', justifyContent: 'space-between', padding: spacing.md }}>
            <Text style={{ color: colors.text, fontSize: 12, fontWeight: '700' }}>{row.label}</Text>
            <Text style={{ color: colors.secondary, fontSize: 11 }}>{row.value}</Text>
          </Card>
        </Pressable>
      ))}
    </ScrollView>
  );
}
