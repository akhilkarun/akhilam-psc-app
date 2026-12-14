import { useCallback, useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { AppHeader, Card, LanguageToggle } from '../../components/ui/AppPrimitives';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { dashboardApiService, type PscAlertItem } from './services/dashboardApiService';

type ChatTurn = {
  id: string;
  question: string;
  answer: string;
  citation: string;
  unannouncedDate: boolean;
};

export function PscAlertAiAssistantScreen({ alertId }: { alertId: string }) {
  const { colors, spacing } = useAppTheme();
  const { language } = useTranslation();

  const [alert, setAlert] = useState<PscAlertItem | null>(null);
  const [loadingAlert, setLoadingAlert] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [prompt, setPrompt] = useState('');
  const [asking, setAsking] = useState(false);
  const [askError, setAskError] = useState<string | null>(null);
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const askingRef = useRef(false);

  const loadAlert = useCallback(async () => {
    if (!alertId) return;
    setLoadingAlert(true);
    setLoadError(null);
    try {
      const detail = await dashboardApiService.fetchPscAlertDetail(alertId);
      setAlert(detail);
    } catch (err) {
      setLoadError((err as ApiError).message ?? 'Unable to load notification context.');
    } finally {
      setLoadingAlert(false);
    }
  }, [alertId]);

  useEffect(() => {
    void loadAlert();
  }, [loadAlert]);

  const handleAsk = async () => {
    if (askingRef.current || asking) return;
    const clean = prompt.trim();
    if (clean.length < 2) {
      setAskError('Please enter a question about this notification.');
      return;
    }

    askingRef.current = true;
    setAsking(true);
    setAskError(null);
    try {
      const res = await dashboardApiService.explainPscAlert(alertId, clean);
      setTurns((prev) => [
        ...prev,
        {
          id: `${Date.now()}`,
          question: clean,
          answer: language === 'ml' ? res.answer_ml : res.answer_en,
          citation: res.citation,
          unannouncedDate: res.unannounced_date,
        },
      ]);
      setPrompt('');
    } catch (err) {
      setAskError((err as ApiError).message ?? 'Unable to get AI notification explanation.');
    } finally {
      setAsking(false);
      askingRef.current = false;
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }} edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="AI Notification Assistant"
        subtitle={language === 'ml' ? 'AI വിജ്ഞാപന സഹായി' : 'Grounded in Official PSC Alert'}
        showBack
        right={<LanguageToggle />}
      />

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {loadingAlert ? (
          <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
            <LoadingState message="Loading official notification context..." />
          </View>
        ) : loadError || !alert ? (
          <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
            <ErrorState title="Notification unavailable" message={loadError ?? 'Not found'} onRetry={() => void loadAlert()} />
          </View>
        ) : (
          <>
            <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 12, flexGrow: 1 }}>
              <Card style={{ backgroundColor: colors.infoBg, borderColor: colors.infoBorder }}>
                <Text style={{ color: colors.primary, fontSize: 11, fontWeight: '800' }}>
                  Grounded Context: {alert.notification_no ?? 'Official PSC Alert'}
                </Text>
                <Text style={{ color: colors.text, fontSize: 13, fontWeight: '700', marginTop: 4 }}>
                  {alert.title}
                </Text>
              </Card>

              {turns.length === 0 ? (
                <Card style={{ gap: 6 }}>
                  <Text style={{ color: colors.secondary, fontSize: 12 }}>
                    Ask about qualification, application deadlines, or announced exam dates for this notification.
                  </Text>
                </Card>
              ) : (
                turns.map((turn) => (
                  <View key={turn.id} style={{ gap: 8 }}>
                    <View style={[styles.userBubble, { backgroundColor: colors.primary }]}>
                      <Text style={{ color: '#FFFFFF', fontSize: 12 }}>{turn.question}</Text>
                    </View>
                    <Card style={{ borderLeftWidth: 4, borderLeftColor: colors.cobalt, gap: 6 }}>
                      <Text style={{ color: colors.cobalt, fontSize: 10, fontWeight: '800' }}>
                        {turn.unannouncedDate ? 'UNANNOUNCED DATE NOTICE' : 'VERIFIED NOTIFICATION ANSWER'}
                      </Text>
                      <Text style={{ color: colors.text, fontSize: 12, lineHeight: 18 }}>{turn.answer}</Text>
                      <Text style={{ color: colors.secondary, fontSize: 10, fontWeight: '700' }}>
                        Citation: {turn.citation}
                      </Text>
                    </Card>
                  </View>
                ))
              )}

              {askError ? <Text style={{ color: colors.crimson, fontSize: 12 }}>{askError}</Text> : null}
            </ScrollView>

            <View style={[styles.composer, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
              <TextInput
                value={prompt}
                onChangeText={setPrompt}
                placeholder="Ask about dates, age, or eligibility..."
                placeholderTextColor={colors.secondary}
                style={[
                  styles.input,
                  { backgroundColor: colors.canvas, borderColor: colors.border, color: colors.text },
                ]}
              />
              <Pressable
                disabled={asking}
                onPress={() => void handleAsk()}
                style={[styles.sendBtn, { backgroundColor: colors.primary, opacity: asking ? 0.6 : 1 }]}
              >
                <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 13 }}>{asking ? '...' : 'Ask'}</Text>
              </Pressable>
            </View>
          </>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  userBubble: {
    alignSelf: 'flex-end',
    maxWidth: '84%',
    borderRadius: 16,
    padding: 12,
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderTopWidth: 1,
  },
  input: {
    flex: 1,
    height: 44,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    fontSize: 12,
  },
  sendBtn: {
    height: 44,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
