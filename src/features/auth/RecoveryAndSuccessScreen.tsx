import { useRef, useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Card, PrimaryButton, SectionTitle } from '../../components/ui/AppPrimitives';
import { screenHref } from '../../config/routes';
import { useAuthStore } from '../../stores/authStore';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { authApiService } from './services/authApiService';

export function RecoveryAndSuccessScreen() {
  const router = useRouter();
  const { colors, radius, spacing } = useAppTheme();
  const user = useAuthStore((state) => state.user);
  const [recoveryInput, setRecoveryInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const submittingRef = useRef(false);

  const handleRecovery = async () => {
    const email = recoveryInput.trim().toLowerCase();
    if (!email || submittingRef.current || submitting) return;
    submittingRef.current = true;
    setSubmitting(true);
    setErrorMsg(null);
    setFeedback(null);
    try {
      const msg = await authApiService.forgotPassword(email);
      setFeedback(msg);
    } catch (err) {
      setErrorMsg((err as ApiError).message || 'Unable to send recovery link.');
    } finally {
      setSubmitting(false);
      submittingRef.current = false;
    }
  };

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: 12 }}>
      <Card
        style={{
          alignItems: 'center',
          backgroundColor: colors.successBg,
          borderColor: colors.successBorder,
        }}
      >
        <View
          style={{
            width: 52,
            height: 52,
            borderRadius: 26,
            backgroundColor: colors.emerald,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ color: colors.onPrimary, fontSize: 22, fontWeight: '900' }}>✓</Text>
        </View>
        <SectionTitle style={{ marginTop: 10 }}>Authentication Success!</SectionTitle>
        <Text style={{ color: colors.secondary, fontSize: 11, marginTop: 5 }}>
          {user ? `Welcome, ${user.name}` : 'ലോഗിൻ വിജയകരം • Account ready'}
        </Text>
        <PrimaryButton
          label="Enter Home Dashboard"
          onPress={() => router.replace(screenHref('C1'))}
          style={{ width: '100%', marginTop: 12 }}
        />
      </Card>

      <Card style={{ gap: 10 }}>
        <SectionTitle>Forgot Password / Account Recovery</SectionTitle>
        <TextInput
          accessibilityLabel="Email or mobile number"
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="Email or +91 mobile"
          placeholderTextColor={colors.secondary}
          value={recoveryInput}
          onChangeText={setRecoveryInput}
          style={{
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: radius.md,
            padding: 12,
            color: colors.text,
          }}
        />
        <PrimaryButton
          label={submitting ? 'Sending...' : 'Send Recovery Link'}
          variant="secondary"
          disabled={!recoveryInput.trim() || submitting}
          onPress={handleRecovery}
        />
        {errorMsg ? (
          <Text style={{ color: colors.crimson, fontSize: 11 }}>{errorMsg}</Text>
        ) : null}
        {feedback ? (
          <Text style={{ color: colors.secondary, fontSize: 11 }}>{feedback}</Text>
        ) : null}
      </Card>
    </ScrollView>
  );
}
