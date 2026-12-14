import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { AppHeader, Card, LanguageToggle } from '../../components/ui/AppPrimitives';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { communityApiService, type CommunityGroupItem } from './services/communityApiService';

export function CommunityGroupsScreen() {
  const router = useRouter();
  const { colors, spacing } = useAppTheme();
  const { language } = useTranslation();

  const [groups, setGroups] = useState<CommunityGroupItem[]>([]);
  const [joinedIds, setJoinedIds] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await communityApiService.fetchGroups();
      setGroups(list);
    } catch (err) {
      setError((err as ApiError).message ?? 'Community study groups are currently unavailable.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const toggleJoin = (id: string) => {
    setJoinedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }} edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="Study Groups & Doubts"
        subtitle={language === 'ml' ? 'പഠന കൂട്ടായ്മകൾ' : 'Moderated Exam Circles'}
        showBack
        right={
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Pressable
              onPress={() => router.push('/community/compose-battle' as Href)}
              style={[styles.battleBtn, { backgroundColor: colors.saffron }]}
            >
              <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '800' }}>Quiz Battle</Text>
            </Pressable>
            <LanguageToggle />
          </View>
        }
      />

      {loading && groups.length === 0 ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <LoadingState message="Loading study groups..." />
        </View>
      ) : error && groups.length === 0 ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <ErrorState title="Community Unavailable" message={error} onRetry={() => void load()} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: spacing.md, gap: 10, flexGrow: 1 }}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void load()} />}
        >
          {groups.length === 0 ? (
            <EmptyState title="No study groups found" description="No exam study groups are published yet." actionLabel="Refresh" onAction={() => void load()} />
          ) : (
            groups.map((group) => {
              const title = language === 'ml' ? group.name_ml || group.name_en : group.name_en;
              const joined = Boolean(joinedIds[group.id]);
              return (
                <Pressable
                  key={group.id}
                  onPress={() =>
                    router.push({
                      pathname: `/community/groups/${group.id}`,
                      params: { groupName: title },
                    } as Href)
                  }
                >
                  <Card style={{ gap: 6 }}>
                    <View style={styles.rowBetween}>
                      <View style={{ paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, backgroundColor: colors.infoBg }}>
                        <Text style={{ color: colors.cobalt, fontSize: 9, fontWeight: '800' }}>MODERATED GROUP</Text>
                      </View>
                      <Pressable onPress={() => toggleJoin(group.id)}>
                        <Text style={{ color: joined ? colors.emerald : colors.primary, fontSize: 11, fontWeight: '800' }}>
                          {joined ? 'Joined' : '+ Join'}
                        </Text>
                      </Pressable>
                    </View>
                    <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>{title}</Text>
                    <Text style={{ color: colors.secondary, fontSize: 11 }}>
                      {group.thread_count} discussions • Tap to open feed →
                    </Text>
                  </Card>
                </Pressable>
              );
            })
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  battleBtn: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
  },
});
