import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppStore } from '../../store/appStore';
import { useBootstrapStore } from '../../stores/bootstrapStore';

export function RecommendedUpdateBanner() {
  const language = useAppStore((state) => state.language);
  const versionStatus = useBootstrapStore((state) => state.versionStatus);
  const dismissed = useBootstrapStore((state) => state.recommendedUpdateDismissed);
  const dismiss = useBootstrapStore((state) => state.dismissRecommendedUpdate);

  if (dismissed || versionStatus.kind !== 'recommended_update') {
    return null;
  }

  const isMl = language === 'ml';
  const message = isMl
    ? `പുതിയ പതിപ്പ് (${versionStatus.latestVersion}) ലഭ്യമാണ്.`
    : `A new version (${versionStatus.latestVersion}) is available.`;

  return (
    <View style={styles.banner}>
      <Text style={styles.text} numberOfLines={1}>
        {message}
      </Text>
      <View style={styles.actions}>
        {versionStatus.storeUrl ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              if (versionStatus.storeUrl) {
                Linking.openURL(versionStatus.storeUrl).catch(() => undefined);
              }
            }}
          >
            <Text style={styles.updateLink}>{isMl ? 'അപ്ഡേറ്റ്' : 'Update'}</Text>
          </Pressable>
        ) : null}
        <Pressable accessibilityRole="button" onPress={dismiss}>
          <Text style={styles.dismissText}>✕</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: '#EEF4FF',
    borderBottomWidth: 1,
    borderBottomColor: '#BFDBFE',
    paddingHorizontal: 14,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  text: {
    flex: 1,
    color: '#102A6B',
    fontSize: 12,
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  updateLink: {
    color: '#1B439B',
    fontSize: 12,
    fontWeight: '800',
  },
  dismissText: {
    color: '#5B6B84',
    fontSize: 13,
    fontWeight: '700',
  },
});
