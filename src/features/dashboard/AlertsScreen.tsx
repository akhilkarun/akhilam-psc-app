import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { Card } from '../../components/ui/AppPrimitives';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { dashboardApiService, type PscAlertItem } from './services/dashboardApiService';

export function AlertsScreen() {
  const { colors, spacing } = useAppTheme();
  const { language } = useTranslation();
  const [alerts, setAlerts] = useState<PscAlertItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const data = await dashboardApiService.fetchPscAlerts();
      setAlerts(data);
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load PSC alerts.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load().catch(() => undefined);
  }, [load]);

  if (loading && alerts.length === 0) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <LoadingState message="Loading PSC alerts..." />
      </View>
    );
  }

  if (error && alerts.length === 0) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <ErrorState title="Unable to load alerts" message={error} onRetry={() => load()} />
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={{ padding: spacing.md, gap: 10, flexGrow: 1 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
    >
      {alerts.length === 0 ? (
        <EmptyState
          title="No PSC alerts"
          description="There are no active PSC exam alerts at the moment."
          actionLabel="Refresh"
          onAction={() => load(true)}
        />
      ) : (
        alerts.map((alert) => {
          const title =
            (language === 'ml' ? alert.title_ml || alert.title_en : alert.title_en || alert.title_ml) ??
            alert.title ??
            'PSC Alert';
          const detail =
            (language === 'ml' ? alert.summary_ml || alert.summary_en : alert.summary_en || alert.summary_ml) ??
            alert.summary ??
            '';

          return (
            <Card
              key={alert.id}
              style={{
                borderLeftWidth: 4,
                borderLeftColor: alert.is_urgent ? colors.saffron : colors.primary,
              }}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ color: colors.primary, fontSize: 10, fontWeight: '900' }}>
                  {alert.category ? alert.category.toUpperCase() : 'OFFICIAL PSC ALERT'}
                </Text>
                {alert.published_at ? (
                  <Text style={{ color: colors.secondary, fontSize: 9 }}>
                    {alert.published_at.slice(0, 10)}
                  </Text>
                ) : null}
              </View>
              <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800', marginTop: 7 }}>
                {title}
              </Text>
              {detail ? (
                <Text style={{ color: colors.secondary, fontSize: 11, marginTop: 4 }}>{detail}</Text>
              ) : null}
            </Card>
          );
        })
      )}
    </ScrollView>
  );
}
