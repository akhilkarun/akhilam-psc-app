import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppLogo, Card, LanguageToggle, PrimaryButton } from '../../components/ui/AppPrimitives';
import { useAppStore } from '../../store/appStore';
import { useBootstrapStore } from '../../stores/bootstrapStore';
import { useAppTheme } from '../../theme';
import type { LocalizedText } from '../../types/bootstrap.types';

const DEFAULT_MAINTENANCE_MESSAGES = {
  en: 'Scheduled maintenance is in progress. Please check back shortly.',
  ml: 'സിസ്റ്റം പരിപാലന പ്രവർത്തനങ്ങൾ നടക്കുകയാണ്. ദയവായി അല്പസമയത്തിന് ശേഷം വീണ്ടും ശ്രമിക്കുക.',
} as const;

export function MaintenanceScreen({ message }: { message?: LocalizedText | null }) {
  const { dark, colors, spacing } = useAppTheme();
  const language = useAppStore((state) => state.language);
  const status = useBootstrapStore((state) => state.status);
  const refreshBootstrap = useBootstrapStore((state) => state.refreshBootstrap);

  const localizedMessage =
    (language === 'ml' ? message?.ml : message?.en) ??
    message?.en ??
    message?.ml ??
    DEFAULT_MAINTENANCE_MESSAGES[language];

  const title =
    language === 'ml' ? 'സിസ്റ്റം പരിപാലനം നടക്കുകയാണ്' : 'Scheduled Maintenance';
  const retryLabel =
    language === 'ml' ? 'വീണ്ടും ശ്രമിക്കുക' : 'Retry';

  return (
    <SafeAreaView
      style={[styles.root, { backgroundColor: dark ? colors.canvas : '#F4F7FC' }]}
      edges={['top', 'bottom', 'left', 'right']}
    >
      <StatusBar style={dark ? 'light' : 'dark'} />
      <View style={[styles.topBar, { paddingHorizontal: spacing.lg }]}>
        <LanguageToggle />
      </View>
      <ScrollView contentContainerStyle={[styles.content, { padding: spacing.xl }]}>
        <Card style={styles.card}>
          <AppLogo size={72} />
          <Text style={[styles.title, { color: dark ? colors.text : '#102A6B' }]}>{title}</Text>
          <Text style={[styles.message, { color: colors.secondary }]}>{localizedMessage}</Text>
          <PrimaryButton
            label={retryLabel}
            loading={status === 'initializing'}
            onPress={() => {
              refreshBootstrap().catch(() => undefined);
            }}
            style={styles.button}
          />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingTop: 8,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  card: {
    alignItems: 'center',
    gap: 14,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
  },
  message: {
    fontSize: 13.5,
    lineHeight: 21,
    textAlign: 'center',
  },
  button: {
    width: '100%',
    marginTop: 6,
  },
});
