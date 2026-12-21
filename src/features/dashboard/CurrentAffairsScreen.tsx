import { Newspaper, Search } from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { AppShell } from '../../layouts/AppShell';
import { useAppTheme } from '../../theme';
import { dashboardApiService, type DashboardPayload } from './services/dashboardApiService';

export function CurrentAffairsScreen() {
  const { colors } = useAppTheme();
  const [items, setItems] = useState<DashboardPayload['current_affairs']>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const data = await dashboardApiService.fetchCurrentAffairs({ q: search });
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load current affairs.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(() => void load(), 200);
    return () => clearTimeout(t);
  }, [load]);

  return (
    <AppShell title="Current Affairs" showBack>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void load(true)} />}
      >
        <View style={[styles.searchBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Search size={16} color={colors.secondary} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search current affairs..."
            placeholderTextColor={colors.secondary}
            style={[styles.searchInput, { color: colors.text }]}
          />
        </View>

        {loading ? (
          <ActivityIndicator style={{ marginVertical: 24 }} color={colors.primary} />
        ) : error ? (
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, alignItems: 'center', gap: 10 }]}>
            <Text style={{ color: '#DC2626', fontWeight: '700', textAlign: 'center' }}>{error}</Text>
            <Pressable onPress={() => void load()} style={{ backgroundColor: colors.primary, paddingHorizontal: 18, paddingVertical: 8, borderRadius: 8 }}>
              <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>Retry</Text>
            </Pressable>
          </View>
        ) : items.length === 0 ? (
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={{ color: colors.secondary }}>No current affairs items available.</Text>
          </View>
        ) : (
          items.map((item) => (
            <View key={item.id} style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={styles.row}>
                <Newspaper size={16} color={colors.primary} />
                <Text style={{ color: colors.primary, fontSize: 11, fontWeight: '800' }}>
                  {item.category ?? 'Kerala & National'}
                </Text>
              </View>
              <Text style={[styles.title, { color: colors.text }]}>{item.title}</Text>
              {item.summary ? (
                <Text style={{ color: colors.secondary, fontSize: 13, lineHeight: 19 }}>{item.summary}</Text>
              ) : null}
            </View>
          ))
        )}
      </ScrollView>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 12, paddingBottom: 32 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
  },
  searchInput: { flex: 1, fontSize: 13.5 },
  card: { padding: 14, borderRadius: 14, borderWidth: 1, gap: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  title: { fontSize: 14.5, fontWeight: '800' },
});
