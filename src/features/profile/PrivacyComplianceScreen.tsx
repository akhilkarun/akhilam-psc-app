import { useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader, Card, LanguageToggle, PrimaryButton } from '../../components/ui/AppPrimitives';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { profileApiService } from './services/profileApiService';

export function PrivacyComplianceScreen() {
  const { colors, spacing } = useAppTheme();
  const { language } = useTranslation();
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const busyRef = useRef(false);

  const handleExport = async () => {
    if (busyRef.current || busy) return;
    busyRef.current = true;
    setBusy(true);
    setStatusMsg(null);
    try {
      const msg = await profileApiService.requestDataExport();
      setStatusMsg(msg || 'Data export request submitted.');
    } catch (err) {
      setStatusMsg((err as ApiError).message ?? 'Unable to request data export.');
    } finally {
      setBusy(false);
      busyRef.current = false;
    }
  };

  const handleDeleteRequest = () => {
    Alert.alert(
      'Permanent Account Deletion',
      'Under the DPDP Act 2023, deleting your account permanently erases your profile, mock attempts, streaks, and saved notes.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm Deletion',
          style: 'destructive',
          onPress: () => {
            if (busyRef.current) return;
            busyRef.current = true;
            setBusy(true);
            profileApiService
              .requestAccountDeletion('User requested erasure from mobile privacy settings')
              .then((msg) => setStatusMsg(msg || 'Account deletion request scheduled.'))
              .catch((err) => setStatusMsg((err as ApiError).message ?? 'Unable to submit deletion request.'))
              .finally(() => {
                setBusy(false);
                busyRef.current = false;
              });
          },
        },
      ],
    );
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
          <Card style={{ backgroundColor: colors.infoBg, borderColor: colors.infoBorder }}>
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
            erases your profile, mock attempts, streaks, and saved notes.
          </Text>
          <PrimaryButton
            label={busy ? 'Processing...' : 'Request Permanent Account Deletion'}
            variant="danger"
            loading={busy}
            onPress={handleDeleteRequest}
          />
        </Card>
      </ScrollView>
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
});
