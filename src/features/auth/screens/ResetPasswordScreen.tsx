import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { AppShell } from '../../../layouts/AppShell';
import { useAppTheme } from '../../../theme';
import { authApiService } from '../services/authApiService';

export function ResetPasswordScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();

  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const handleSubmit = async () => {
    const trimmedEmail = email.trim();
    const trimmedToken = token.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!trimmedToken) {
      setError('Please enter your password reset token.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setError(null);
    setMessage(null);
    setSubmitting(true);
    try {
      const msg = await authApiService.resetPassword({
        email: trimmedEmail,
        token: trimmedToken,
        password,
        password_confirmation: confirm,
      });
      setMessage(msg);
      redirectTimerRef.current = setTimeout(() => router.replace('/login'), 1200);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reset password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell title="Reset Password" showBack hideNav>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="Email address"
            placeholderTextColor={colors.secondary}
            autoCapitalize="none"
            keyboardType="email-address"
            style={[styles.input, { color: colors.text, borderColor: colors.border }]}
          />
          <TextInput
            value={token}
            onChangeText={setToken}
            placeholder="Reset token"
            placeholderTextColor={colors.secondary}
            autoCapitalize="none"
            style={[styles.input, { color: colors.text, borderColor: colors.border }]}
          />
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="New password"
            placeholderTextColor={colors.secondary}
            secureTextEntry
            style={[styles.input, { color: colors.text, borderColor: colors.border }]}
          />
          <TextInput
            value={confirm}
            onChangeText={setConfirm}
            placeholder="Confirm new password"
            placeholderTextColor={colors.secondary}
            secureTextEntry
            style={[styles.input, { color: colors.text, borderColor: colors.border }]}
          />

          {error ? <Text style={{ color: '#DC2626', fontSize: 12.5 }}>{error}</Text> : null}
          {message ? <Text style={{ color: '#059669', fontSize: 12.5 }}>{message}</Text> : null}

          <Pressable
            disabled={submitting}
            onPress={() => void handleSubmit()}
            style={[styles.btn, { backgroundColor: colors.primary, opacity: submitting ? 0.6 : 1 }]}
          >
            <Text style={styles.btnText}>{submitting ? 'Updating...' : 'Reset Password'}</Text>
          </Pressable>
        </View>
      </ScrollView>
      </KeyboardAvoidingView>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16 },
  card: { padding: 16, borderRadius: 14, borderWidth: 1, gap: 12 },
  input: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, height: 44, fontSize: 14 },
  btn: { height: 46, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  btnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 14 },
});
