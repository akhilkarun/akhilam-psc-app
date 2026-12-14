import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { AppHeader, Card, LanguageToggle, PrimaryButton } from '../../components/ui/AppPrimitives';
import { useHardwareBack } from '../../hooks/useHardwareBack';
import { useReferenceData } from '../../hooks/useReferenceData';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { DateOfBirthPicker } from '../auth/components/DateOfBirthPicker';
import { FormErrorMessage } from '../auth/components/FormErrorMessage';
import { FormInput } from '../auth/components/FormInput';
import { SelectDropdownModal, type SelectOption } from '../auth/components/SelectDropdownModal';
import { profileApiService } from './services/profileApiService';

const QUALIFICATION_OPTIONS: readonly SelectOption[] = [
  { value: '10th', label: '10th / SSLC' },
  { value: 'plus2', label: 'Plus Two (12th)' },
  { value: 'degree', label: 'Graduation / Degree' },
  { value: 'pg', label: 'Post Graduation (PG)' },
  { value: 'other', label: 'Other / Diploma' },
];

export function EditProfileScreen() {
  const router = useRouter();
  const { colors, spacing } = useAppTheme();
  const { language } = useTranslation();
  const { districts } = useReferenceData();

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [district, setDistrict] = useState('');
  const [qualification, setQualification] = useState<'10th' | 'plus2' | 'degree' | 'pg' | 'other'>('degree');
  const [dob, setDob] = useState('');
  const [initialSnapshot, setInitialSnapshot] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | undefined>(undefined);
  const [successMsg, setSuccessMsg] = useState<string | undefined>(undefined);
  const savingRef = useRef(false);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const profile = await profileApiService.fetchProfile();
      const loadedName = profile.name ?? '';
      const loadedDistrict = profile.district ?? '';
      const loadedQual = (profile.qualification as typeof qualification | null) ?? 'degree';
      setName(loadedName);
      setDistrict(loadedDistrict);
      setQualification(loadedQual);
      setInitialSnapshot(`${loadedName}|${loadedDistrict}|${loadedQual}|`);
    } catch (err) {
      setLoadError((err as ApiError).message ?? 'Unable to load profile.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const isDirty = `${name}|${district}|${qualification}|${dob}` !== initialSnapshot;
  useHardwareBack(() => {
    if (!isDirty || saving) return false;
    Alert.alert('Discard Changes?', 'You have unsaved profile changes.', [
      { text: 'Stay', style: 'cancel' },
      { text: 'Discard', style: 'destructive', onPress: () => router.back() },
    ]);
    return true;
  }, isDirty && !saving);

  const districtOptions = useMemo<readonly SelectOption[]>(
    () =>
      districts.map((d) => ({
        value: d.name_en,
        label: language === 'ml' ? d.name_ml || d.name_en : d.name_en,
        subtitle: language === 'ml' ? d.name_en : (d.name_ml ?? undefined),
      })),
    [districts, language],
  );

  const handleSave = async () => {
    if (savingRef.current || saving) return;
    setErrorMsg(undefined);
    setSuccessMsg(undefined);
    if (name.trim().length < 2) {
      setErrorMsg('Full name must be at least 2 characters.');
      return;
    }

    savingRef.current = true;
    setSaving(true);
    try {
      await profileApiService.updateProfileInfo({
        name: name.trim(),
        district: district.trim() || undefined,
        qualification,
        ...(dob ? { eligibility: { date_of_birth: dob } } : {}),
      });
      setInitialSnapshot(`${name.trim()}|${district.trim()}|${qualification}|${dob}`);
      setSuccessMsg('Profile changes saved successfully.');
    } catch (err) {
      const apiErr = err as ApiError;
      setErrorMsg(apiErr.fieldErrors?.name?.[0] ?? apiErr.message ?? 'Unable to save profile.');
    } finally {
      setSaving(false);
      savingRef.current = false;
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }} edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="Edit Profile & Qualification"
        subtitle={language === 'ml' ? 'പ്രൊഫൈൽ എഡിറ്റ് ചെയ്യുക' : 'Personal & Eligibility Details'}
        showBack
        right={<LanguageToggle />}
      />

      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <LoadingState message="Loading profile details..." />
        </View>
      ) : loadError ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <ErrorState title="Unable to load profile" message={loadError} onRetry={() => void load()} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 12 }} keyboardShouldPersistTaps="handled">
          {errorMsg ? <FormErrorMessage message={errorMsg} /> : null}
          {successMsg ? (
            <Card style={{ backgroundColor: colors.successBg, borderColor: colors.successBorder }}>
              <Text style={{ color: colors.successText, fontSize: 12, fontWeight: '700' }}>{successMsg}</Text>
            </Card>
          ) : null}

          <Card style={{ gap: 12 }}>
            <FormInput label="Full Name" value={name} onChangeText={setName} placeholder="Enter your full name" />

            <SelectDropdownModal
              label="Home District (For District Leaderboard)"
              selectedValue={district}
              placeholder="Select district"
              options={districtOptions}
              onSelect={setDistrict}
            />

            <SelectDropdownModal
              label="Educational Qualification"
              selectedValue={qualification}
              placeholder="Select qualification"
              options={QUALIFICATION_OPTIONS}
              onSelect={(v) => setQualification(v as typeof qualification)}
            />

            <DateOfBirthPicker
              label="Date of Birth (Optional — For Age Eligibility)"
              value={dob}
              onChange={setDob}
            />
          </Card>

          <View style={styles.footer}>
            <PrimaryButton label={saving ? 'Saving...' : 'Save Profile Changes'} loading={saving} onPress={handleSave} />
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  footer: {
    marginTop: 4,
  },
});
