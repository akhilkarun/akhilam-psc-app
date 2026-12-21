import { useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader, Card, LanguageToggle, PrimaryButton } from '../../components/ui/AppPrimitives';
import { useHardwareBack } from '../../hooks/useHardwareBack';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { FormErrorMessage } from '../auth/components/FormErrorMessage';
import { communityApiService } from './services/communityApiService';

export function ComposeDoubtAndBattleScreen() {
  const router = useRouter();
  const { colors, radius, spacing } = useAppTheme();
  const { language } = useTranslation();

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | undefined>(undefined);
  const submittingRef = useRef(false);

  const isDirty = title.trim().length > 0 || body.trim().length > 0;
  useHardwareBack(() => {
    if (!isDirty || submitting) return false;
    Alert.alert('Discard Doubt Draft?', 'Leave without publishing your question?', [
      { text: 'Stay', style: 'cancel' },
      { text: 'Discard', style: 'destructive', onPress: () => router.back() },
    ]);
    return true;
  }, isDirty && !submitting);

  const handlePublish = async () => {
    if (submittingRef.current || submitting) return;
    setErrorMsg(undefined);
    if (title.trim().length < 4 || body.trim().length < 8) {
      setErrorMsg('Please enter a title (min 4 chars) and your doubt details (min 8 chars).');
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    try {
      await communityApiService.createThread({ title: title.trim(), body: body.trim() });
      setTitle('');
      setBody('');
      router.back();
    } catch (err) {
      setErrorMsg((err as ApiError).message ?? 'Unable to publish doubt right now.');
    } finally {
      setSubmitting(false);
      submittingRef.current = false;
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }} edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="Ask Doubt or 1v1 Battle"
        subtitle={language === 'ml' ? 'സംശയം ചോദിക്കുക / ക്വിസ് ബാറ്റിൽ' : 'Peer Doubt & Rapid Quiz'}
        showBack
        right={<LanguageToggle />}
      />

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 14 }} keyboardShouldPersistTaps="handled">
          {errorMsg ? <FormErrorMessage message={errorMsg} /> : null}

          <Card style={{ gap: 10 }}>
            <Text style={{ color: colors.text, fontSize: 14, fontWeight: '800' }}>Post a Study Doubt</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Short topic or question title..."
              placeholderTextColor={colors.secondary}
              style={[
                styles.input,
                { borderColor: colors.border, backgroundColor: colors.canvas, color: colors.text, borderRadius: radius.md },
              ]}
            />
            <TextInput
              value={body}
              onChangeText={setBody}
              multiline
              numberOfLines={4}
              placeholder="Type your doubt in Malayalam or English..."
              placeholderTextColor={colors.secondary}
              style={[
                styles.textarea,
                { borderColor: colors.border, backgroundColor: colors.canvas, color: colors.text, borderRadius: radius.md },
              ]}
            />
            <PrimaryButton label={submitting ? 'Publishing...' : 'Publish Doubt'} loading={submitting} onPress={handlePublish} />
          </Card>

          <Card style={{ backgroundColor: colors.warningBg, borderColor: colors.saffron, gap: 8 }}>
            <Text style={{ color: colors.text, fontSize: 14, fontWeight: '800' }}>1v1 Rapid Quiz Battle</Text>
            <Text style={{ color: colors.secondary, fontSize: 12 }}>
              Challenge yourself or a study partner to a rapid 5-question Kerala PSC drill.
            </Text>
            <PrimaryButton
              label="Start 1v1 Rapid Quiz Drill →"
              variant="secondary"
              onPress={() => router.push('/community/battles' as Href)}
            />
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
  },
  textarea: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 100,
    textAlignVertical: 'top',
    fontSize: 13,
  },
});
