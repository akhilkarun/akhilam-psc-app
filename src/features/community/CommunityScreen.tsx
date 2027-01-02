import { useCallback, useEffect, useState } from 'react';
import { Modal, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import {
  Award,
  Bell,
  Compass,
  HelpCircle,
  MessageSquare,
  MessagesSquare,
  Plus,
  QrCode,
  Swords,
  ThumbsUp,
  Trophy,
  Users,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { AppHeader, Card, LanguageToggle, PrimaryButton } from '../../components/ui/AppPrimitives';
import { useTranslation } from '../../i18n';
import { AppShell } from '../../layouts/AppShell';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { type CommunityHubData, communityApiService } from './services/communityApiService';

export function CommunityScreen() {
  const router = useRouter();
  const { dark, colors, spacing } = useAppTheme();
  const { language, t } = useTranslation();

  const [hub, setHub] = useState<CommunityHubData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [joiningInvite, setJoiningInvite] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await communityApiService.fetchHub();
      setHub(data);
    } catch (err) {
      setError((err as ApiError).message || 'Community is currently unavailable.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData().catch(() => undefined);
  }, [loadData]);

  const handleJoinInvite = async () => {
    const clean = inviteCode.trim();
    if (!clean || joiningInvite) return;
    setJoiningInvite(true);
    setInviteError(null);
    try {
      const joined = await communityApiService.joinByInvite(clean);
      setInviteOpen(false);
      setInviteCode('');
      await loadData();
      router.push(`/community/${joined.id}` as Href);
    } catch (err) {
      setInviteError((err as ApiError).message || 'Invalid or expired invite code.');
    } finally {
      setJoiningInvite(false);
    }
  };

  const header = (
    <AppHeader
      title={language === 'ml' ? 'പഠന കമ്മ്യൂണിറ്റി' : 'Study Community'}
      subtitle={t('community.homeSubtitle')}
      showBack
      right={<LanguageToggle />}
    />
  );

  if (loading && !hub) {
    return (
      <AppShell currentScreen="C1" header={header}>
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <LoadingState message="Loading study community..." />
        </View>
      </AppShell>
    );
  }

  if (error && !hub) {
    return (
      <AppShell currentScreen="C1" header={header}>
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <ErrorState title="Community Unavailable" message={error} onRetry={loadData} />
        </View>
      </AppShell>
    );
  }

  const myCommunities = hub?.joined_groups ?? [];
  const suggested = hub?.suggested_groups ?? [];
  const trendingDoubts = hub?.trending_doubts ?? [];
  const topContributors = hub?.top_contributors ?? [];

  const featureTiles = [
    {
      id: 'doubts',
      label: language === 'ml' ? 'സംശയ നിവാരണം' : 'Doubt Forum',
      sub: `${hub?.stats.unanswered_doubts_count ?? 0} open`,
      icon: HelpCircle,
      color: '#109CB0',
      bg: dark ? '#0F2933' : '#E6F7F9',
      route: '/community/doubts',
    },
    {
      id: 'battles',
      label: language === 'ml' ? 'ക്വിസ് ബാറ്റിൽ' : 'Quiz Battles',
      sub: `${hub?.stats.open_battles_count ?? 0} live/open`,
      icon: Swords,
      color: '#FF8200',
      bg: dark ? '#3B2106' : '#FFF4E5',
      route: '/community/battles',
    },
    {
      id: 'leaderboard',
      label: language === 'ml' ? 'ടോപ്പ് റാങ്കുകൾ' : 'Leaderboard',
      sub: 'Weekly & all-time',
      icon: Trophy,
      color: colors.accent,
      bg: dark ? '#2E1065' : '#F5F3FF',
      route: '/community/leaderboard',
    },
    {
      id: 'chats',
      label: t('community.chats'),
      sub: 'Group chats',
      icon: MessagesSquare,
      color: '#0284C7',
      bg: dark ? '#0C2D48' : '#E0F2FE',
      route: '/community/chats',
    },
  ] as const;

  return (
    <AppShell currentScreen="C1" header={header}>
      <ScrollView
        contentContainerStyle={{ padding: spacing.md, gap: 14, flexGrow: 1, paddingBottom: 28 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={loadData} />}
      >
        <LinearGradient colors={[colors.buttonPrimaryBg, colors.primary]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={{ color: '#FFFFFF', fontSize: 18, fontWeight: '900' }}>{t('community.homeTitle')}</Text>
            <Text style={{ color: '#BFDBFE', fontSize: 12 }}>
              {myCommunities.length} joined groups · {hub?.stats.open_battles_count ?? 0} active battles
            </Text>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <Pressable onPress={() => router.push('/community/doubts' as Href)} style={[styles.heroBtn, { backgroundColor: '#109CB0' }]}>
              <Plus size={14} color="#FFFFFF" />
              <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '800' }}>Ask Doubt</Text>
            </Pressable>
            <Pressable onPress={() => setInviteOpen(true)} style={styles.heroBtn}>
              <QrCode size={14} color={colors.primary} />
              <Text style={{ color: colors.primary, fontSize: 11, fontWeight: '800' }}>Invite Code</Text>
            </Pressable>
            <Pressable onPress={() => router.push('/community/discover' as Href)} style={[styles.heroBtn, { backgroundColor: '#FF8200' }]}>
              <Compass size={14} color="#FFFFFF" />
              <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '800' }}>{t('community.discover')}</Text>
            </Pressable>
          </View>
        </LinearGradient>

        {/* 2x2 Quick Action Grid */}
        <View style={styles.tileGrid}>
          {featureTiles.map((tile) => {
            const Icon = tile.icon;
            return (
              <Pressable
                key={tile.id}
                onPress={() => router.push(tile.route as Href)}
                style={({ pressed }) => [
                  styles.featureTile,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    opacity: pressed ? 0.88 : 1,
                  },
                ]}
              >
                <View style={[styles.iconBadge, { backgroundColor: tile.bg }]}>
                  <Icon size={18} color={tile.color} />
                </View>
                <Text style={{ color: colors.text, fontSize: 13.5, fontWeight: '800' }}>{tile.label}</Text>
                <Text style={{ color: colors.secondary, fontSize: 11 }}>{tile.sub}</Text>
              </Pressable>
            );
          })}
        </View>

        {/* Joined Groups */}
        {myCommunities.length > 0 ? (
          <View style={{ gap: 8 }}>
            <View style={styles.sectionHeader}>
              <Text style={{ color: colors.text, fontSize: 14.5, fontWeight: '900' }}>{t('community.myCommunities')}</Text>
              <Pressable onPress={() => router.push('/community/mine' as Href)}>
                <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '700' }}>View All</Text>
              </Pressable>
            </View>
            {myCommunities.slice(0, 3).map((c) => (
              <Pressable key={c.id} onPress={() => router.push(`/community/${c.id}/chat` as Href)}>
                <Card style={{ gap: 4 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text style={{ color: colors.primary, fontSize: 10, fontWeight: '800' }}>
                      {c.exam_domain?.code ?? 'GENERAL'} • {c.visibility.toUpperCase()}
                    </Text>
                    <Text style={{ color: colors.emerald, fontSize: 10, fontWeight: '800' }}>Open Chat →</Text>
                  </View>
                  <Text style={{ color: colors.text, fontSize: 14, fontWeight: '800' }}>{c.name}</Text>
                  <Text style={{ color: colors.secondary, fontSize: 11 }}>{c.member_count} members</Text>
                </Card>
              </Pressable>
            ))}
          </View>
        ) : null}

        {/* Trending Doubts */}
        <View style={{ gap: 8 }}>
          <View style={styles.sectionHeader}>
            <Text style={{ color: colors.text, fontSize: 14.5, fontWeight: '900' }}>Trending Doubts</Text>
            <Pressable onPress={() => router.push('/community/doubts' as Href)}>
              <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '700' }}>See Forum →</Text>
            </Pressable>
          </View>
          {trendingDoubts.length === 0 ? (
            <EmptyState
              title="No doubts posted yet"
              description="Be the first to ask a question in the Doubt Forum."
              actionLabel="Ask Doubt"
              onAction={() => router.push('/community/doubts' as Href)}
            />
          ) : (
            trendingDoubts.map((d) => (
              <Pressable key={d.id} onPress={() => router.push(`/community/threads/${d.id}` as Href)}>
                <Card style={{ gap: 6 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={{ color: '#109CB0', fontSize: 10, fontWeight: '800' }}>
                      {d.examination?.short_code ?? 'PSC'} {d.subject ? `• ${d.subject.name_en}` : ''}
                    </Text>
                    <Text style={{ color: d.is_resolved ? colors.emerald : '#D97706', fontSize: 10, fontWeight: '800' }}>
                      {d.is_resolved ? '✓ Resolved' : 'Open'}
                    </Text>
                  </View>
                  <Text style={{ color: colors.text, fontSize: 13.5, fontWeight: '800' }} numberOfLines={2}>
                    {d.title}
                  </Text>
                  <View style={{ flexDirection: 'row', gap: 14 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <ThumbsUp size={12} color={colors.secondary} />
                      <Text style={{ color: colors.secondary, fontSize: 11 }}>{d.like_count ?? 0}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <MessageSquare size={12} color={colors.secondary} />
                      <Text style={{ color: colors.secondary, fontSize: 11 }}>{d.reply_count ?? 0} answers</Text>
                    </View>
                  </View>
                </Card>
              </Pressable>
            ))
          )}
        </View>

        {/* Top Contributors Preview */}
        {topContributors.length > 0 ? (
          <View style={{ gap: 8 }}>
            <View style={styles.sectionHeader}>
              <Text style={{ color: colors.text, fontSize: 14.5, fontWeight: '900' }}>Top Contributors</Text>
              <Pressable onPress={() => router.push('/community/leaderboard' as Href)}>
                <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '700' }}>Leaderboard →</Text>
              </Pressable>
            </View>
            <Card style={{ gap: 10 }}>
              {topContributors.slice(0, 3).map((entry) => (
                <View key={entry.user_id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <View style={[styles.rankBadge, { backgroundColor: entry.rank === 1 ? colors.accent : colors.primary }]}>
                    <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '900' }}>#{entry.rank}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>{entry.name}</Text>
                    <Text style={{ color: colors.secondary, fontSize: 11 }}>
                      {entry.answers_count ?? 0} answers · {entry.accepted_count ?? 0} accepted
                    </Text>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <Award size={14} color="#109CB0" />
                    <Text style={{ color: '#109CB0', fontSize: 12, fontWeight: '800' }}>{entry.points} pts</Text>
                  </View>
                </View>
              ))}
            </Card>
          </View>
        ) : null}

        {/* Suggested Communities */}
        <View style={{ gap: 8 }}>
          <View style={styles.sectionHeader}>
            <Text style={{ color: colors.text, fontSize: 14.5, fontWeight: '900' }}>Suggested Study Groups</Text>
            <Pressable onPress={() => router.push('/community/discover' as Href)}>
              <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '700' }}>Browse All</Text>
            </Pressable>
          </View>
          {suggested.length === 0 ? (
            <EmptyState title="No suggested groups" description="Check back soon or browse all study circles." />
          ) : (
            suggested.map((c) => (
              <Pressable key={c.id} onPress={() => router.push(`/community/${c.id}` as Href)}>
                <Card style={{ gap: 4 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text style={{ color: colors.cobalt, fontSize: 10, fontWeight: '800' }}>
                      {c.exam_domain?.code ?? 'GENERAL'} • {c.visibility.toUpperCase()}
                    </Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <Users size={11} color={colors.secondary} />
                      <Text style={{ color: colors.secondary, fontSize: 10 }}>{c.member_count}</Text>
                    </View>
                  </View>
                  <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>{c.name}</Text>
                  {c.description ? (
                    <Text numberOfLines={2} style={{ color: colors.secondary, fontSize: 11 }}>{c.description}</Text>
                  ) : null}
                </Card>
              </Pressable>
            ))
          )}
        </View>

        {/* Settings & Guidelines Row */}
        <Pressable onPress={() => router.push('/community/notifications' as Href)}>
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Bell size={16} color={colors.saffron} />
            <Text style={{ flex: 1, color: colors.text, fontSize: 13, fontWeight: '700' }}>
              {t('community.notifSettings')} & {t('community.guidelines')}
            </Text>
            <Text style={{ color: colors.secondary, fontWeight: '800' }}>›</Text>
          </Card>
        </Pressable>
      </ScrollView>

      <Modal transparent visible={inviteOpen} animationType="fade" onRequestClose={() => setInviteOpen(false)}>
        <Pressable onPress={() => setInviteOpen(false)} style={styles.modalOverlay}>
          <Pressable onPress={() => undefined} style={[styles.modalCard, { backgroundColor: colors.surface }]}>
            <Text style={{ color: colors.text, fontSize: 16, fontWeight: '900' }}>{t('community.joinByInvite')}</Text>
            <TextInput
              value={inviteCode}
              onChangeText={setInviteCode}
              placeholder="Enter invite code (e.g. KPSC261)"
              placeholderTextColor={colors.secondary}
              autoCapitalize="characters"
              style={[styles.input, { borderColor: colors.border, color: colors.text, backgroundColor: colors.canvas }]}
            />
            {inviteError ? <Text style={{ color: colors.crimson, fontSize: 12 }}>{inviteError}</Text> : null}
            <PrimaryButton label={joiningInvite ? 'Joining...' : 'Join Community'} loading={joiningInvite} onPress={handleJoinInvite} />
          </Pressable>
        </Pressable>
      </Modal>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: 18, padding: 16, gap: 12 },
  heroBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 10,
  },
  tileGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  featureTile: {
    width: '48%',
    flexGrow: 1,
    minWidth: 145,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  iconBadge: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rankBadge: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(15,23,42,0.55)', justifyContent: 'center', padding: 20 },
  modalCard: { borderRadius: 18, padding: 20, gap: 12 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13 },
});
