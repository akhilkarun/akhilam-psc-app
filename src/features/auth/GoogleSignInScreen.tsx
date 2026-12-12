import { ScrollView, Text } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { EmptyState } from '../../components/feedback/StateViews';
import { Card, PrimaryButton } from '../../components/ui/AppPrimitives';
import { useFeatureConfigStore } from '../../stores/featureConfigStore';
import { useAppTheme } from '../../theme';

export function GoogleSignInScreen() {
  const router = useRouter();
  const { colors, spacing } = useAppTheme();
  const flags = useFeatureConfigStore((state) => state.flags);
  const initialized = useFeatureConfigStore((state) => state.initialized);
  const googleEnabled = !initialized || flags.google_login === true;

  if (!googleEnabled) {
    return (
      <ScrollView contentContainerStyle={{ padding: spacing.xl, flexGrow: 1, justifyContent: 'center' }}>
        <EmptyState
          title="Google Sign-In Disabled"
          description="Google Sign-In is currently disabled by server configuration. Please sign in with email or mobile OTP."
          actionLabel="Back to Login"
          onAction={() => router.replace('/login' as Href)}
        />
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.xl, gap: 14 }}>
      <Card style={{ gap: 8 }}>
        <Text style={{ fontSize: 16, fontWeight: '900', color: colors.text }}>
          Google Sign-In
        </Text>
        <Text style={{ fontSize: 12, color: colors.secondary, lineHeight: 18 }}>
          Google OAuth SDK is not configured in this build yet. Once configured with a Google OAuth client ID, this screen will exchange your Google ID token with POST /api/v1/auth/google.
        </Text>
      </Card>

      <PrimaryButton
        label="Sign In with Email & Password"
        onPress={() => router.replace('/login' as Href)}
      />
      <PrimaryButton
        label="Sign In with Mobile OTP"
        variant="secondary"
        onPress={() => router.replace('/B1' as Href)}
      />
    </ScrollView>
  );
}
