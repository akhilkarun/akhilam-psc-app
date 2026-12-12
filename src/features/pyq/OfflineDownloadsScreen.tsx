import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { Card } from '../../components/ui/AppPrimitives';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { type OfflinePackageItem, studyMaterialsApiService } from './services/studyMaterialsApiService';

export function OfflineDownloadsScreen() {
  const { colors, spacing } = useAppTheme();
  const { language } = useTranslation();
  const [packages, setPackages] = useState<OfflinePackageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadManifest = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await studyMaterialsApiService.fetchSyncManifest();
      setPackages(list);
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load offline packages.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadManifest().catch(() => undefined);
  }, [loadManifest]);

  if (loading && packages.length === 0) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <LoadingState message="Checking offline packages..." />
      </View>
    );
  }

  if (error && packages.length === 0) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <ErrorState title="Offline Sync Unavailable" message={error} onRetry={loadManifest} />
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={{ padding: spacing.md, gap: 10, flexGrow: 1 }}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={loadManifest} />}
    >
      {packages.length === 0 ? (
        <EmptyState
          title="No offline packages available"
          description="Offline study bundles published by the backend will appear here."
          actionLabel="Refresh"
          onAction={loadManifest}
        />
      ) : (
        packages.map((pkg) => (
          <Card key={pkg.id} style={{ gap: 4 }}>
            <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>
              {(language === 'ml' ? pkg.title_ml || pkg.title_en : pkg.title_en || pkg.title_ml) ?? 'Offline Package'}
            </Text>
            <Text style={{ color: colors.secondary, fontSize: 11 }}>
              {pkg.items_count ? `${pkg.items_count} items` : 'Bundle'}{' '}
              {pkg.total_bytes ? `• ${(pkg.total_bytes / (1024 * 1024)).toFixed(1)} MB` : ''}
            </Text>
          </Card>
        ))
      )}
    </ScrollView>
  );
}
