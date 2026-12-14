import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { AppHeader, Card, LanguageToggle } from '../../components/ui/AppPrimitives';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { profileApiService, type SubscriptionHistoryData } from './services/profileApiService';

export function SubscriptionManageScreen() {
  const { colors, spacing } = useAppTheme();
  const { language } = useTranslation();
  const [data, setData] = useState<SubscriptionHistoryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await profileApiService.fetchSubscriptionHistory();
      setData(res);
    } catch (err) {
      setError((err as ApiError).message ?? 'Unable to load subscription details.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }} edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="Subscription & Receipts"
        subtitle={language === 'ml' ? 'സബ്സ്ക്രിപ്ഷൻ & ബില്ലിംഗ്' : 'Plan Status & History'}
        showBack
        right={<LanguageToggle />}
      />

      {loading && !data ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <LoadingState message="Loading subscription details..." />
        </View>
      ) : error && !data ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <ErrorState title="Subscription unavailable" message={error} onRetry={() => void load()} />
        </View>
      ) : !data ? null : (
        <ScrollView
          contentContainerStyle={{ padding: spacing.md, gap: 12, flexGrow: 1 }}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void load()} />}
        >
          <View style={[styles.planCard, { backgroundColor: colors.primary }]}>
            <View style={[styles.tierBadge, { backgroundColor: data.is_pro ? colors.emerald : colors.saffron }]}>
              <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '900' }}>
                {data.is_pro ? 'ACTIVE PRO MEMBER' : 'FREE TIER'}
              </Text>
            </View>
            <Text style={{ color: '#FFFFFF', fontSize: 17, fontWeight: '800' }}>
              {data.plan_tier.toUpperCase()} Plan
            </Text>
            <Text style={{ color: '#DCE3EC', fontSize: 12 }}>
              {data.expires_at ? `Valid until: ${data.expires_at.slice(0, 10)}` : 'No active paid renewal'}
            </Text>
          </View>

          <Card style={{ gap: 8 }}>
            <Text style={{ color: colors.text, fontSize: 14, fontWeight: '800' }}>Billing & Receipt History</Text>
            {data.receipts.length === 0 ? (
              <EmptyState
                title="No billing receipts"
                description="Your in-app store receipts will appear here after any subscription purchase."
              />
            ) : (
              data.receipts.map((r) => (
                <View key={r.id} style={[styles.receiptRow, { borderBottomColor: colors.border }]}>
                  <View>
                    <Text style={{ color: colors.text, fontSize: 12, fontWeight: '700' }}>
                      {r.title} ({r.amount})
                    </Text>
                    <Text style={{ color: colors.secondary, fontSize: 10 }}>
                      {r.date} • {r.reference}
                    </Text>
                  </View>
                </View>
              ))
            )}
          </Card>

          <Card style={{ backgroundColor: colors.slate100 }}>
            <Text style={{ color: colors.secondary, fontSize: 11, lineHeight: 16 }}>{data.management_guide}</Text>
          </Card>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  planCard: {
    borderRadius: 18,
    padding: 16,
    gap: 8,
    alignItems: 'flex-start',
  },
  tierBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  receiptRow: {
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});
