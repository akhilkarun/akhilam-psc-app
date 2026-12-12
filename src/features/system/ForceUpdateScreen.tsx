import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppLogo, Card, LanguageToggle, PrimaryButton } from '../../components/ui/AppPrimitives';
import { useAppStore } from '../../store/appStore';
import { useBootstrapStore } from '../../stores/bootstrapStore';
import { useAppTheme } from '../../theme';

export function ForceUpdateScreen({
  installedVersion,
  minimumSupported,
  latestVersion,
  storeUrl,
}: {
  installedVersion: string;
  minimumSupported: string;
  latestVersion: string;
  storeUrl: string | null;
}) {
  const { dark, colors, spacing } = useAppTheme();
  const language = useAppStore((state) => state.language);
  const refreshBootstrap = useBootstrapStore((state) => state.refreshBootstrap);
  const status = useBootstrapStore((state) => state.status);

  const isMl = language === 'ml';
  const title = isMl ? 'ആപ്പ് അപ്ഡേറ്റ് ആവശ്യമാണ്' : 'Update Required';
  const body = isMl
    ? `തുടരുന്നതിന് AKHILAM PSC-യുടെ ഏറ്റവും പുതിയ പതിപ്പ് (${latestVersion}) ഇൻസ്റ്റാൾ ചെയ്യുക. നിലവിലെ പതിപ്പ്: ${installedVersion} (കുറഞ്ഞത്: ${minimumSupported}).`
    : `Please update AKHILAM PSC to the latest version (${latestVersion}) to continue. Installed: ${installedVersion} (minimum supported: ${minimumSupported}).`;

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
          <Text style={[styles.body, { color: colors.secondary }]}>{body}</Text>
          {storeUrl ? (
            <PrimaryButton
              label={isMl ? 'അപ്ഡേറ്റ് ചെയ്യുക' : 'Update Now'}
              onPress={() => {
                Linking.openURL(storeUrl).catch(() => undefined);
              }}
              style={styles.button}
            />
          ) : null}
          <PrimaryButton
            label={isMl ? 'വീണ്ടും പരിശോധിക്കുക' : 'Check Again'}
            variant="secondary"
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
  body: {
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: 'center',
  },
  button: {
    width: '100%',
  },
});
