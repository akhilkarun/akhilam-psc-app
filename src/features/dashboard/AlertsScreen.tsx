import { useCallback, useEffect, useState } from 'react';
import { Linking, Modal, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { Card, PrimaryButton } from '../../components/ui/AppPrimitives';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { dashboardApiService, type PscAlertItem } from './services/dashboardApiService';

export function AlertsScreen() {
  const router = useRouter();
  const { colors, radius, spacing } = useAppTheme();
  const { language } = useTranslation();
  const [alerts, setAlerts] = useState<PscAlertItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedAlert, setSelectedAlert] = useState<PscAlertItem | null>(null);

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

  const handleOpenAlert = async (alert: PscAlertItem) => {
    setSelectedAlert(alert);
    try {
      const fresh = await dashboardApiService.fetchPscAlertDetail(alert.id);
      setSelectedAlert(fresh);
    } catch {
      // Keep list summary if detail fetch fails offline
    }
  };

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
    <View style={{ flex: 1 }}>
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
              <Pressable key={alert.id} accessibilityRole="button" onPress={() => handleOpenAlert(alert)}>
                <Card
                  style={{
                    borderLeftWidth: 4,
                    borderLeftColor: alert.is_urgent ? colors.saffron : colors.primary,
                  }}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text style={{ color: colors.primary, fontSize: 10, fontWeight: '900' }}>
                      {alert.alert_type ? alert.alert_type.toUpperCase() : 'OFFICIAL PSC ALERT'}
                      {alert.is_verified ? ' • ✓ VERIFIED' : ''}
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
                    <Text style={{ color: colors.secondary, fontSize: 11, marginTop: 4 }} numberOfLines={2}>
                      {detail}
                    </Text>
                  ) : null}
                </Card>
              </Pressable>
            );
          })
        )}
      </ScrollView>

      <Modal
        transparent
        visible={selectedAlert !== null}
        animationType="fade"
        onRequestClose={() => setSelectedAlert(null)}
      >
        <Pressable
          onPress={() => setSelectedAlert(null)}
          style={{ flex: 1, backgroundColor: colors.overlay, justifyContent: 'center', padding: spacing.lg }}
        >
          <Pressable
            onPress={() => undefined}
            style={{
              backgroundColor: colors.surface,
              borderRadius: radius.xl,
              padding: spacing.xl,
              gap: 10,
              maxWidth: 480,
              width: '100%',
              alignSelf: 'center',
            }}
          >
            {selectedAlert ? (
              <>
                <Text style={{ color: colors.primary, fontSize: 10, fontWeight: '900' }}>
                  {selectedAlert.notification_no ? `NO: ${selectedAlert.notification_no}` : 'OFFICIAL NOTIFICATION'}
                  {selectedAlert.is_verified ? ' • ✓ VERIFIED' : ''}
                </Text>
                <Text style={{ color: colors.text, fontSize: 16, fontWeight: '900' }}>
                  {(language === 'ml'
                    ? selectedAlert.title_ml || selectedAlert.title_en
                    : selectedAlert.title_en || selectedAlert.title_ml) ??
                    selectedAlert.title ??
                    'PSC Alert'}
                </Text>
                <Text style={{ color: colors.secondary, fontSize: 12, lineHeight: 19 }}>
                  {(language === 'ml'
                    ? selectedAlert.summary_ml || selectedAlert.summary_en
                    : selectedAlert.summary_en || selectedAlert.summary_ml) ??
                    selectedAlert.summary ??
                    ''}
                </Text>
                {selectedAlert.application_end_date ? (
                  <Text style={{ color: colors.saffron, fontSize: 11, fontWeight: '800' }}>
                    Last Date: {selectedAlert.application_end_date}
                  </Text>
                ) : null}
                {selectedAlert.exam_date ? (
                  <Text style={{ color: colors.emerald, fontSize: 11, fontWeight: '800' }}>
                    Exam Date: {selectedAlert.exam_date}
                  </Text>
                ) : null}
                <PrimaryButton
                  label="Ask AI Notification Assistant →"
                  onPress={() => {
                    const id = selectedAlert.id;
                    setSelectedAlert(null);
                    router.push(`/psc-alerts/${id}/ai-assistant` as Href);
                  }}
                />
                {selectedAlert.official_source_url ? (
                  <PrimaryButton
                    label="Open Official Source"
                    variant="secondary"
                    onPress={() => Linking.openURL(selectedAlert.official_source_url!)}
                  />
                ) : null}
              </>
            ) : null}
            <PrimaryButton label="Close" onPress={() => setSelectedAlert(null)} />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
