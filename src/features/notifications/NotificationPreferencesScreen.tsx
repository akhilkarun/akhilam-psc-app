import { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { AppHeader, Card } from '../../components/ui/AppPrimitives';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { type NotificationPreferenceItem, notificationApiService } from './services/notificationApiService';

export function NotificationPreferencesScreen() {
  const { colors, spacing } = useAppTheme();
  const [prefs, setPrefs] = useState<NotificationPreferenceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savingCategory, setSavingCategory] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const items = await notificationApiService.fetchPreferences();
      setPrefs(items);
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load notification preferences.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load().catch(() => undefined);
  }, [load]);

  const toggle = async (
    category: string,
    field: 'push_enabled' | 'in_app_enabled',
    value: boolean,
  ) => {
    const previous = prefs;
    const next = prefs.map((item) => (item.category === category ? { ...item, [field]: value } : item));
    const target = next.find((item) => item.category === category);
    if (!target) return;

    setSaveError(null);
    setPrefs(next);
    setSavingCategory(category);

    try {
      const updated = await notificationApiService.updatePreferences([
        {
          category: target.category,
          push_enabled: target.push_enabled,
          in_app_enabled: target.in_app_enabled,
          quiet_hours_start: target.quiet_hours_start,
          quiet_hours_end: target.quiet_hours_end,
        },
      ]);
      setPrefs(updated);
    } catch (err) {
      setPrefs(previous);
      setSaveError((err as ApiError).message || 'Could not update notification preference.');
    } finally {
      setSavingCategory(null);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.canvas }]} edges={['top']}>
      <AppHeader
        title="Notification Preferences"
        subtitle="Manage push & in-app alerts by category"
        showBack
      />

      {loading ? (
        <View style={{ padding: spacing.lg }}>
          <LoadingState message="Loading preferences..." />
        </View>
      ) : error ? (
        <View style={{ padding: spacing.lg }}>
          <ErrorState title="Could not load preferences" message={error} onRetry={load} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: 12, paddingBottom: 32 }}>
          {saveError ? (
            <Card style={{ borderColor: colors.crimson, borderWidth: 1, padding: 12 }}>
              <Text style={{ color: colors.crimson, fontSize: 12.5, fontWeight: '700' }}>{saveError}</Text>
            </Card>
          ) : null}
          {prefs.map((item) => (
            <Card key={item.category} style={styles.card}>
              <Text style={[styles.label, { color: colors.text }]}>{item.label}</Text>
              <Text style={[styles.desc, { color: colors.secondary }]}>{item.description}</Text>

              <View style={[styles.toggleRow, { borderTopColor: colors.border }]}>
                <Text style={[styles.toggleLabel, { color: colors.text }]}>Push Notifications</Text>
                <Switch
                  value={item.push_enabled}
                  disabled={savingCategory === item.category}
                  onValueChange={(val) => toggle(item.category, 'push_enabled', val)}
                />
              </View>

              <View style={[styles.toggleRow, { borderTopColor: colors.border }]}>
                <Text style={[styles.toggleLabel, { color: colors.text }]}>In-App Notification Center</Text>
                <Switch
                  value={item.in_app_enabled}
                  disabled={savingCategory === item.category}
                  onValueChange={(val) => toggle(item.category, 'in_app_enabled', val)}
                />
              </View>
            </Card>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  card: { padding: 16, gap: 8 },
  label: { fontSize: 15, fontWeight: '800' },
  desc: { fontSize: 12, lineHeight: 17, marginBottom: 4 },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  toggleLabel: { fontSize: 13, fontWeight: '600' },
});
