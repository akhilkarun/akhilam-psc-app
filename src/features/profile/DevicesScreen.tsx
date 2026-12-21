import { Smartphone } from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppShell } from '../../layouts/AppShell';
import { useAppTheme } from '../../theme';
import { profileApiService } from './services/profileApiService';

export function DevicesScreen() {
  const { colors } = useAppTheme();
  const [devices, setDevices] = useState<Array<{ id: string; platform?: string; device_name?: string; last_active_at?: string | null }>>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const data = await profileApiService.fetchDevices();
      setDevices(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load connected devices.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <AppShell title="Connected Devices" showBack>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void load(true)} />}
      >
        {loading ? (
          <ActivityIndicator style={{ marginVertical: 24 }} color={colors.primary} />
        ) : error ? (
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, flexDirection: 'column', gap: 10 }]}>
            <Text style={{ color: '#DC2626', fontWeight: '700', textAlign: 'center' }}>{error}</Text>
            <Pressable onPress={() => void load()} style={{ backgroundColor: colors.primary, paddingHorizontal: 18, paddingVertical: 8, borderRadius: 8 }}>
              <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>Retry</Text>
            </Pressable>
          </View>
        ) : devices.length === 0 ? (
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={{ color: colors.secondary }}>No active devices found.</Text>
          </View>
        ) : (
          devices.map((d) => (
            <View key={d.id} style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Smartphone size={20} color={colors.primary} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={{ color: colors.text, fontWeight: '800', fontSize: 14 }}>
                  {d.device_name ?? d.platform ?? 'Mobile Device'}
                </Text>
                <Text style={{ color: colors.secondary, fontSize: 12 }}>
                  {(d.platform ?? 'unknown').toUpperCase()}
                  {d.last_active_at ? ` · Last active ${d.last_active_at}` : ''}
                </Text>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 12 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 14, borderWidth: 1 },
});
