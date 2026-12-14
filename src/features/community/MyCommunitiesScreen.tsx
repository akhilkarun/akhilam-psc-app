import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { AppHeader, Card, LanguageToggle } from '../../components/ui/AppPrimitives';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { type CommunityItem, communityApiService } from './services/communityApiService';

export function MyCommunitiesScreen() {
  const router = useRouter();
  const { colors, spacing } = useAppTheme();
  const { t } = useTranslation();
  const [items, setItems] = useState<CommunityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await communityApiService.fetchMine());
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load your communities.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load().catch(() => undefined);
  }, [load]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }} edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader title={t('community.myCommunities')} subtitle="Unlimited Communities" showBack right={<LanguageToggle />} />
      {loading && items.length === 0 ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <LoadingState message="Loading joined communities..." />
        </View>
      ) : error && items.length === 0 ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <ErrorState title="Unavailable" message={error} onRetry={load} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: spacing.md, gap: 10, flexGrow: 1 }}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
        >
          {items.length === 0 ? (
            <EmptyState
              title="No communities joined"
              description="Discover PSC, SSC, RRB, or NEET study groups to join."
              actionLabel={t('community.discover')}
              onAction={() => router.push('/community/discover' as Href)}
            />
          ) : (
            items.map((c) => (
              <Pressable
                key={c.id}
                onPress={() => router.push((c.is_joined ? `/community/${c.id}/chat` : `/community/${c.id}`) as Href)}
              >
                <Card style={{ gap: 4 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text style={{ color: colors.primary, fontSize: 10, fontWeight: '800' }}>
                      {(c.my_role ?? 'member').toUpperCase()}
                    </Text>
                    <Text style={{ color: c.is_joined ? colors.emerald : colors.saffron, fontSize: 10, fontWeight: '800' }}>
                      {c.is_joined ? 'Active' : 'Pending Approval'}
                    </Text>
                  </View>
                  <Text style={{ color: colors.text, fontSize: 14, fontWeight: '800' }}>{c.name}</Text>
                  <Text style={{ color: colors.secondary, fontSize: 11 }}>{c.member_count} members</Text>
                </Card>
              </Pressable>
            ))
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
