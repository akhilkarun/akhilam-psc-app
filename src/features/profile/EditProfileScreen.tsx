import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Image, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { requireOptionalNativeModule } from 'expo-modules-core';
import { useRouter } from 'expo-router';
import { Camera } from 'lucide-react-native';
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
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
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
      setAvatarUrl(profile.avatar_url ?? null);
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

  const handlePickAvatar = async () => {
    if (uploadingAvatar) return;
    setErrorMsg(undefined);
    setSuccessMsg(undefined);

    const nativePicker = requireOptionalNativeModule('ExponentImagePicker');
    if (!nativePicker) {
      setErrorMsg(
        language === 'ml'
          ? 'ഈ ഫീച്ചറിന് ആപ്പ് പുതുക്കി ബിൽഡ് ചെയ്യേണ്ടതുണ്ട് (npx expo run:android).'
          : 'Photo picker requires a rebuilt development build (run npx expo run:android).',
      );
      return;
    }

    let ImagePicker: typeof import('expo-image-picker');
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      ImagePicker = require('expo-image-picker') as typeof import('expo-image-picker');
    } catch {
      setErrorMsg(
        language === 'ml'
          ? 'ഈ ഫീച്ചറിന് ആപ്പ് പുതുക്കി ബിൽഡ് ചെയ്യേണ്ടതുണ്ട് (npx expo run:android).'
          : 'Photo picker requires a rebuilt development build (run npx expo run:android).',
      );
      return;
    }

    let permission: { granted: boolean };
    let result: import('expo-image-picker').ImagePickerResult;
    try {
      permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setErrorMsg(
          language === 'ml'
            ? 'പ്രൊഫൈൽ ചിത്രം മാറ്റാൻ ഗാലറി അനുമതി നൽകുക.'
            : 'Please allow photo library access to upload a profile picture.',
        );
        return;
      }

      result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });
    } catch {
      setErrorMsg(
        language === 'ml'
          ? 'ഈ ബിൽഡിൽ ഫോട്ടോ പിക്കർ ലഭ്യമല്ല. ദയവായി ആപ്പ് റീബിൽഡ് ചെയ്യുക.'
          : 'Photo picker native module is unavailable in this build. Please rebuild the app with `npx expo run:android`.',
      );
      return;
    }

    if (result.canceled || !result.assets?.[0]) {
      return;
    }

    const asset = result.assets[0];
    const ext = asset.mimeType === 'image/png' ? 'png' : 'jpg';
    const mime = asset.mimeType === 'image/png' ? 'image/png' : 'image/jpeg';

    const formData = new FormData();
    if (Platform.OS === 'web' && asset.file) {
      formData.append('avatar', asset.file);
    } else {
      formData.append('avatar', {
        uri: asset.uri,
        name: asset.fileName ?? `avatar-${Date.now()}.${ext}`,
        type: mime,
      } as unknown as Blob);
    }

    setUploadingAvatar(true);
    try {
      const uploaded = await profileApiService.uploadAvatar(formData);
      setAvatarUrl(uploaded.avatar_url ?? asset.uri);
      setSuccessMsg(
        language === 'ml'
          ? 'പ്രൊഫൈൽ ചിത്രം വിജയകരമായി അപ്‌ഡേറ്റ് ചെയ്തു.'
          : 'Profile photo updated successfully.',
      );
    } catch (err) {
      const apiErr = err as ApiError;
      setErrorMsg(
        apiErr.fieldErrors?.avatar?.[0] ??
          apiErr.message ??
          (language === 'ml' ? 'ചിത്രം അപ്‌ലോഡ് ചെയ്യാനായില്ല.' : 'Unable to upload profile photo.'),
      );
    } finally {
      setUploadingAvatar(false);
    }
  };

  const initials =
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'S';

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

          {/* Profile Avatar Upload Card */}
          <Card style={{ alignItems: 'center', gap: 10, paddingVertical: 20 }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={language === 'ml' ? 'പ്രൊഫൈൽ ചിത്രം മാറ്റുക' : 'Change profile photo'}
              disabled={uploadingAvatar}
              onPress={() => void handlePickAvatar()}
              style={({ pressed }) => ({
                opacity: pressed || uploadingAvatar ? 0.8 : 1,
              })}
            >
              <View
                style={{
                  width: 92,
                  height: 92,
                  borderRadius: 46,
                  backgroundColor: colors.primarySoft,
                  borderWidth: 2,
                  borderColor: colors.primary,
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                }}
              >
                {avatarUrl ? (
                  <Image
                    source={{ uri: avatarUrl }}
                    style={{ width: '100%', height: '100%' }}
                    resizeMode="cover"
                  />
                ) : (
                  <Text style={{ color: colors.primary, fontSize: 30, fontWeight: '800' }}>
                    {initials}
                  </Text>
                )}
              </View>
              <View
                style={{
                  position: 'absolute',
                  right: 0,
                  bottom: 0,
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  backgroundColor: colors.primary,
                  borderWidth: 2,
                  borderColor: colors.surface,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {uploadingAvatar ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Camera size={16} color="#FFFFFF" strokeWidth={2.2} />
                )}
              </View>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={uploadingAvatar}
              onPress={() => void handlePickAvatar()}
            >
              <Text style={{ color: colors.primary, fontSize: 13.5, fontWeight: '700' }}>
                {uploadingAvatar
                  ? language === 'ml'
                    ? 'അപ്‌ലോഡ് ചെയ്യുന്നു...'
                    : 'Uploading photo...'
                  : language === 'ml'
                    ? 'പ്രൊഫൈൽ ചിത്രം മാറ്റുക'
                    : 'Change Profile Photo'}
              </Text>
            </Pressable>
            <Text style={{ color: colors.secondary, fontSize: 11.5 }}>
              {language === 'ml' ? 'JPG അല്ലെങ്കിൽ PNG · പരമാവധി 2 MB' : 'JPG or PNG · Square crop'}
            </Text>
          </Card>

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
