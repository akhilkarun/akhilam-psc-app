import { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Card, PrimaryButton, SectionTitle } from '../../components/ui/AppPrimitives';
import { screenHref } from '../../config/routes';
import { useAppStore } from '../../store/appStore';
import { useAppTheme } from '../../theme';

export function RecoveryAndSuccessScreen() {
  const router = useRouter();
  const { colors, radius, spacing } = useAppTheme();
  const setGuest = useAppStore((state) => state.setGuest);
  const [recoveryInput, setRecoveryInput] = useState('');
  const [submitted, setSubmitted] = useState(false);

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
          ലോഗിൻ വിജയകരം • Demo account ready
        </Text>
        <PrimaryButton
          label="Enter Home Dashboard"
          onPress={() => {
            setGuest(false);
            router.push(screenHref('C1'));
          }}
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
          label={submitted ? 'Recovery Instructions Sent' : 'Send Recovery Link'}
          variant="secondary"
          disabled={!recoveryInput.trim()}
          onPress={() => setSubmitted(true)}
        />
        {submitted ? (
          <Text style={{ color: colors.secondary, fontSize: 11 }}>
            If an account exists for that contact, recovery steps have been sent.
          </Text>
        ) : null}
      </Card>
    </ScrollView>
  );
}
