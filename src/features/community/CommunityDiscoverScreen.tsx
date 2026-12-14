import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { AppHeader, Card, LanguageToggle, PrimaryButton } from '../../components/ui/AppPrimitives';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { type CommunityItem, communityApiService } from './services/communityApiService';

export function CommunityDiscoverScreen() {
  const router = useRouter();
  const { colors, radius, spacing } = useAppTheme();
  const { t } = useTranslation();

  const [q, setQ] = useState('');
  const [visibility, setVisibility] = useState<'all' | 'public' | 'approval'>('all');
  const [items, setItems] = useState<CommunityItem[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (cursor?: string | null) => {
      if (!cursor) setLoading(true);
      setError(null);
      try {
        const res = await communityApiService.discover({
          q: q.trim() || undefined,
          visibility: visibility === 'all' ? undefined : visibility,
          cursor: cursor ?? undefined,
        });
        setItems((prev) => (cursor ? [...prev, ...res.items] : res.items));
        setNextCursor(res.nextCursor);
        setHasMore(res.hasMore);
      } catch (err) {
        setError((err as ApiError).message || 'Unable to load communities.');
      } finally {
        setLoading(false);
      }
    },
    [q, visibility],
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      load(null).catch(() => undefined);
    }, 250);
    return () => clearTimeout(timer);
  }, [load]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }} edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader title={t('community.discover')} subtitle="Search Exam Circles" showBack right={<LanguageToggle />} />

      <ScrollView
        contentContainerStyle={{ padding: spacing.md, gap: 10, flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => load(null)} />}
      >
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Search PSC, SSC, RRB, NEET..."
          placeholderTextColor={colors.secondary}
          style={[styles.input, { borderColor: colors.border, backgroundColor: colors.surface, color: colors.text, borderRadius: radius.md }]}
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={{ gap: 8, alignItems: 'center' }}>
          {(['all', 'public', 'approval'] as const).map((v) => {
            const active = visibility === v;
            return (
              <Pressable
                key={v}
                onPress={() => setVisibility(v)}
                style={[styles.chip, { backgroundColor: active ? colors.primary : colors.surface, borderColor: active ? colors.primary : colors.border }]}
              >
                <Text style={{ color: active ? '#FFFFFF' : colors.text, fontSize: 11, fontWeight: '700' }}>
                  {v.toUpperCase()}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {loading && items.length === 0 ? (
          <View style={{ flex: 1, justifyContent: 'center' }}>
            <LoadingState message="Searching communities..." />
          </View>
        ) : error && items.length === 0 ? (
          <ErrorState title="Unable to load" message={error} onRetry={() => load(null)} />
        ) : items.length === 0 ? (
          <EmptyState title="No matching communities" description="Try another search or filter." actionLabel="Reset" onAction={() => { setQ(''); setVisibility('all'); }} />
        ) : (
          <>
            {items.map((c) => (
              <Pressable key={c.id} onPress={() => router.push(`/community/${c.id}` as Href)}>
                <Card style={{ gap: 6 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text style={{ color: colors.primary, fontSize: 10, fontWeight: '800' }}>
                      {c.exam_domain?.code ?? 'GENERAL'} • {c.visibility.toUpperCase()}
                    </Text>
                    <Text style={{ color: c.is_joined ? colors.emerald : colors.cobalt, fontSize: 10, fontWeight: '800' }}>
                      {c.is_joined ? 'Joined' : c.visibility === 'approval' ? 'Request' : 'View'}
                    </Text>
                  </View>
                  <Text style={{ color: colors.text, fontSize: 14, fontWeight: '800' }}>{c.name}</Text>
                  {c.description ? <Text numberOfLines={2} style={{ color: colors.secondary, fontSize: 11 }}>{c.description}</Text> : null}
                  <Text style={{ color: colors.secondary, fontSize: 10 }}>{c.member_count} members</Text>
                </Card>
              </Pressable>
            ))}
            {hasMore && nextCursor ? (
              <PrimaryButton label="Load More" variant="secondary" onPress={() => load(nextCursor)} />
            ) : null}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  input: { borderWidth: 1, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1 },
});
