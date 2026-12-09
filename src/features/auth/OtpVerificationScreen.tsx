import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Card, PrimaryButton } from '../../components/ui/AppPrimitives';
import { screenHref } from '../../config/routes';
import { useAppTheme } from '../../theme';

export function OtpVerificationScreen() {
  const router = useRouter();
  const { colors, radius, spacing } = useAppTheme();
  const [resent, setResent] = useState(false);

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.xl, gap: 16 }}>
      <Card style={{ backgroundColor: colors.infoBg, borderColor: colors.infoBorder }}>
        <Text style={{ color: colors.text, fontSize: 12 }}>
          Demo OTP sent to <Text style={{ fontWeight: '800' }}>+91 98470 54321</Text>
        </Text>
      </Card>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        {['4', '8', '2', '9', '1', '6'].map((digit, index) => (
          <View
            key={`${digit}-${index}`}
            style={{
              flex: 1,
              height: 52,
              borderRadius: radius.md,
              borderWidth: 2,
              borderColor: colors.primary,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: colors.surface,
            }}
          >
            <Text style={{ color: colors.text, fontSize: 18, fontWeight: '900' }}>{digit}</Text>
          </View>
        ))}
      </View>

      <Text style={{ color: colors.emerald, fontWeight: '700', fontSize: 12 }}>
        ✓ Demo OTP verified
      </Text>

      <Card>
        <Text style={{ color: colors.secondary, fontSize: 11 }}>
          Didn't receive SMS? Resend via SMS or WhatsApp
        </Text>
        <Pressable accessibilityRole="button" onPress={() => setResent(true)}>
          <Text style={{ color: colors.saffron, fontWeight: '800', fontSize: 12, marginTop: 8 }}>
            {resent ? 'Demo OTP Resent ✓' : 'Resend OTP'}
          </Text>
        </Pressable>
      </Card>

      <PrimaryButton label="Verify & Continue" onPress={() => router.push(screenHref('B7'))} />
    </ScrollView>
  );
}
