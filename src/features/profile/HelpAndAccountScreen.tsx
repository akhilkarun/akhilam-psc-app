import { useRef, useState } from 'react';
import { Pressable, ScrollView, Text } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { Card } from '../../components/ui/AppPrimitives';
import { useOnboardingStore } from '../../store/onboardingStore';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { authApiService } from '../auth/services/authApiService';
import { profileApiService } from './services/profileApiService';

export function HelpAndAccountScreen() {
  const router = useRouter();
  const { colors, spacing } = useAppTheme();
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const busyRef = useRef(false);

  const handleLogout = async () => {
    if (busyRef.current || busy) return;
    busyRef.current = true;
    setBusy(true);
    setErrorMsg(null);
    try {
      await authApiService.logout('current');
      useOnboardingStore.getState().resetOnboarding();
      router.replace('/login' as Href);
    } catch (err) {
      setErrorMsg((err as ApiError).message || 'Unable to log out cleanly.');
    } finally {
      setBusy(false);
      busyRef.current = false;
    }
  };

  const handleExport = async () => {
    if (busyRef.current || busy) return;
    busyRef.current = true;
    setBusy(true);
    setErrorMsg(null);
    setFeedback(null);
    try {
      const msg = await profileApiService.requestDataExport();
      setFeedback(msg || 'Data export request submitted.');
    } catch (err) {
      setErrorMsg((err as ApiError).message || 'Unable to request data export.');
    } finally {
      setBusy(false);
      busyRef.current = false;
    }
  };

  const handleDeleteAccount = async () => {
    if (busyRef.current || busy) return;
    busyRef.current = true;
    setBusy(true);
    setErrorMsg(null);
    setFeedback(null);
    try {
      const msg = await profileApiService.requestAccountDeletion('User requested deletion from mobile app');
      setFeedback(msg || 'Account deletion request submitted.');
    } catch (err) {
      setErrorMsg((err as ApiError).message || 'Unable to request account deletion.');
    } finally {
      setBusy(false);
      busyRef.current = false;
    }
  };

  const items = [
    { label: 'Request Personal Data Export (DPDP)', onPress: handleExport, danger: false },
    { label: 'Logout', onPress: handleLogout, danger: true },
    { label: 'Request Account Deletion', onPress: handleDeleteAccount, danger: true },
  ];

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
      {errorMsg ? (
        <Text style={{ color: colors.crimson, fontSize: 12, fontWeight: '700' }}>{errorMsg}</Text>
      ) : null}
      {feedback ? (
        <Text style={{ color: colors.emerald, fontSize: 12, fontWeight: '700' }}>{feedback}</Text>
      ) : null}

      {items.map((item) => (
        <Pressable
          key={item.label}
          accessibilityRole="button"
          disabled={busy}
          onPress={item.onPress}
          style={{ opacity: busy ? 0.6 : 1 }}
        >
          <Card style={{ padding: spacing.md, flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text
              style={{
                color: item.danger ? colors.crimson : colors.text,
                fontSize: 12,
                fontWeight: '700',
              }}
            >
              {item.label}
            </Text>
            <Text style={{ color: colors.secondary }}>→</Text>
          </Card>
        </Pressable>
      ))}
    </ScrollView>
  );
}
