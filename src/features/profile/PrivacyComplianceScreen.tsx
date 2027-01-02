import { useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader, Card, LanguageToggle, PrimaryButton } from '../../components/ui/AppPrimitives';
import { useTranslation } from '../../i18n';
import { useAuthStore } from '../../stores/authStore';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { profileApiService } from './services/profileApiService';

export function PrivacyComplianceScreen() {
  const router = useRouter();
  const { colors, radius, spacing } = useAppTheme();
  const { language } = useTranslation();
  const clearSession = useAuthStore((s) => s.clearSession);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [statusTone, setStatusTone] = useState<'info' | 'danger'>('info');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const busyRef = useRef(false);

  const handleExport = async () => {
    if (busyRef.current || busy) return;
    busyRef.current = true;
    setBusy(true);
    setStatusMsg(null);
    setStatusTone('info');
    try {
      const msg = await profileApiService.requestDataExport();
      setStatusMsg(msg || 'Data export request submitted.');
    } catch (err) {
      setStatusTone('danger');
      setStatusMsg((err as ApiError).message ?? 'Unable to request data export.');
    } finally {
      setBusy(false);
      busyRef.current = false;
    }
  };

  const handleDeleteRequest = () => {
    setDeleteError(null);
    setPassword('');
    setDeleteModalOpen(true);
  };

  const handleConfirmDeletion = async () => {
    if (busyRef.current || busy) return;
    if (!password.trim()) {
      setDeleteError('Please enter your current password to confirm account deletion.');
      return;
    }
    busyRef.current = true;
    setBusy(true);
    setDeleteError(null);
    try {
      await profileApiService.requestAccountDeletion({
        reason: 'User requested erasure from mobile privacy settings',
        password,
      });
      setDeleteModalOpen(false);
      setPassword('');
      await clearSession();
      router.replace('/login' as Href);
    } catch (err) {
      const message = (err as ApiError).message ?? 'Unable to submit deletion request.';
      setDeleteError(message);
    } finally {
      setBusy(false);
      busyRef.current = false;
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }} edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="Privacy, Terms & Data"
        subtitle={language === 'ml' ? 'സ്വകാര്യത & അക്കൗണ്ട് സുരക്ഷ' : 'DPDP Act 2023 Compliance'}
        showBack
        right={<LanguageToggle />}
      />

      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 12 }}>
        {statusMsg ? (
          <Card
            style={{
              backgroundColor: statusTone === 'danger' ? colors.dangerBg : colors.infoBg,
              borderColor: statusTone === 'danger' ? colors.crimson : colors.infoBorder,
            }}
          >
            <Text style={{ color: colors.text, fontSize: 12, fontWeight: '700' }}>{statusMsg}</Text>
          </Card>
        ) : null}

        <Card style={{ gap: 12 }}>
          <View style={styles.linkRow}>
            <Text style={{ color: colors.text, fontSize: 13, fontWeight: '700' }}>Terms of Service</Text>
            <Text style={{ color: colors.secondary, fontSize: 12 }}>Active</Text>
          </View>
          <View style={styles.linkRow}>
            <Text style={{ color: colors.text, fontSize: 13, fontWeight: '700' }}>DPDP Act 2023 Privacy Policy</Text>
            <Text style={{ color: colors.secondary, fontSize: 12 }}>Compliant</Text>
          </View>
          <Pressable disabled={busy} onPress={() => void handleExport()} style={styles.linkRow}>
            <Text style={{ color: colors.cobalt, fontSize: 13, fontWeight: '800' }}>
              Export My Learning & Attempt Data (JSON)
            </Text>
            <Text style={{ color: colors.cobalt, fontWeight: '800' }}>↓</Text>
          </Pressable>
        </Card>

        <Card style={{ backgroundColor: colors.dangerBg, borderColor: colors.crimson, gap: 10 }}>
          <Text style={{ color: colors.crimson, fontSize: 14, fontWeight: '800' }}>
            Permanent Account Deletion
          </Text>
          <Text style={{ color: colors.text, fontSize: 12, lineHeight: 18 }}>
            Under India&apos;s Digital Personal Data Protection (DPDP) Act 2023, deleting your account permanently
            erases your profile, mock attempts, streaks, and saved notes. You will be signed out of all devices.
          </Text>
          <PrimaryButton
            label={busy ? 'Processing...' : 'Request Permanent Account Deletion'}
            variant="danger"
            loading={busy}
            onPress={handleDeleteRequest}
          />
        </Card>
      </ScrollView>

      <Modal
        visible={deleteModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!busy) setDeleteModalOpen(false);
        }}
      >
        <View style={[styles.modalBackdrop, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
          <View
            style={[
              styles.modalCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.xl,
                padding: spacing.lg,
              },
            ]}
          >
            <Text style={{ color: colors.crimson, fontSize: 16, fontWeight: '800' }}>
              Confirm Account Deletion
            </Text>
            <Text style={{ color: colors.secondary, fontSize: 12, lineHeight: 18 }}>
              Enter your password to schedule permanent erasure of your account and sign out of all devices.
            </Text>
            <TextInput
              accessibilityLabel="Current password"
              placeholder="Enter current password"
              placeholderTextColor={colors.textMuted}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              value={password}
              onChangeText={(value) => {
                setPassword(value);
                if (deleteError) setDeleteError(null);
              }}
              style={{
                borderWidth: 1,
                borderColor: deleteError ? colors.crimson : colors.border,
                borderRadius: radius.md,
                paddingHorizontal: 12,
                paddingVertical: 10,
                color: colors.text,
                backgroundColor: colors.canvas,
              }}
            />
            {deleteError ? (
              <Text accessibilityRole="alert" style={{ color: colors.crimson, fontSize: 12, fontWeight: '600' }}>
                {deleteError}
              </Text>
            ) : null}
            <Text style={{ color: colors.textMuted, fontSize: 11, lineHeight: 16 }}>
              If you signed up with OTP/Google and have no password, set one first via Forgot Password or contact
              support.
            </Text>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
              <View style={{ flex: 1 }}>
                <PrimaryButton
                  label="Cancel"
                  variant="secondary"
                  disabled={busy}
                  onPress={() => setDeleteModalOpen(false)}
                />
              </View>
              <View style={{ flex: 1 }}>
                <PrimaryButton
                  label={busy ? 'Deleting...' : 'Delete'}
                  variant="danger"
                  loading={busy}
                  onPress={() => void handleConfirmDeletion()}
                />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  linkRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    borderWidth: 1,
    gap: 12,
  },
});
