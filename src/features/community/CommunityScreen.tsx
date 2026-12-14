import { useCallback, useEffect, useState } from 'react';
import { Modal, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import {
  Bell,
  Compass,
  FileText,
  MessageSquare,
  MessagesSquare,
  QrCode,
  Shield,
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
import { type CommunityItem, communityApiService } from './services/communityApiService';

export function CommunityScreen() {
  const router = useRouter();
  const { dark, colors, spacing } = useAppTheme();
  const { t } = useTranslation();

  const [myCommunities, setMyCommunities] = useState<CommunityItem[]>([]);
  const [suggested, setSuggested] = useState<CommunityItem[]>([]);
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
      const [mine, disc] = await Promise.all([
        communityApiService.fetchMine(),
        communityApiService.discover({ sort: 'popular' }),
      ]);
      setMyCommunities(mine);
      setSuggested(disc.items.slice(0, 4));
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
      title="Study Community"
      subtitle={t('community.homeSubtitle')}
      showBack
      right={<LanguageToggle />}
    />
  );

  if (loading && myCommunities.length === 0 && suggested.length === 0) {
    return (
      <AppShell currentScreen="C1" header={header}>
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <LoadingState message="Loading study communities..." />
        </View>
      </AppShell>
    );
  }

  if (error && myCommunities.length === 0 && suggested.length === 0) {
    return (
      <AppShell currentScreen="C1" header={header}>
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <ErrorState title="Community Unavailable" message={error} onRetry={loadData} />
        </View>
      </AppShell>
    );
  }

  const quickLinks = [
    { id: 'mine', label: t('community.myCommunities'), sub: `${myCommunities.length} joined`, icon: Users, color: colors.primary, route: '/community/mine' },
    { id: 'chats', label: t('community.chats'), sub: 'Unread & active', icon: MessagesSquare, color: '#0284C7', route: '/community/chats' },
    { id: 'discover', label: t('community.discover'), sub: 'PSC, RRB, SSC, NEET', icon: Compass, color: colors.emerald, route: '/community/discover' },
    { id: 'notifs', label: t('community.notifSettings'), sub: 'Mute & alerts', icon: Bell, color: colors.saffron, route: '/community/notifications' },
    { id: 'guidelines', label: t('community.guidelines'), sub: 'Group safety rules', icon: FileText, color: '#7C3AED', route: '/community/guidelines' },
  ] as const;

  return (
    <AppShell currentScreen="C1" header={header}>
      <ScrollView
        contentContainerStyle={{ padding: spacing.md, gap: 14, flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={loadData} />}
      >
        <LinearGradient colors={['#17105F', '#231987']} style={styles.hero}>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={{ color: '#FFFFFF', fontSize: 18, fontWeight: '900' }}>{t('community.homeTitle')}</Text>
            <Text style={{ color: '#BFDBFE', fontSize: 12 }}>{t('community.noDmNotice')}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Pressable onPress={() => setInviteOpen(true)} style={styles.heroBtn}>
              <QrCode size={15} color="#17105F" />
              <Text style={{ color: '#17105F', fontSize: 11, fontWeight: '800' }}>Invite Code</Text>
            </Pressable>
            <Pressable onPress={() => router.push('/community/discover' as Href)} style={[styles.heroBtn, { backgroundColor: colors.saffron }]}>
              <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '800' }}>{t('community.discover')}</Text>
            </Pressable>
          </View>
        </LinearGradient>

        <Card style={{ padding: 0, overflow: 'hidden' }}>
          {quickLinks.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Pressable
                key={item.id}
                onPress={() => router.push(item.route as Href)}
                style={[
                  styles.quickRow,
                  idx < quickLinks.length - 1 && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
                ]}
              >
                <View style={[styles.iconBadge, { backgroundColor: dark ? colors.slate100 : '#EEF4FF' }]}>
                  <Icon size={17} color={item.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>{item.label}</Text>
                  <Text style={{ color: colors.secondary, fontSize: 11 }}>{item.sub}</Text>
                </View>
                <Text style={{ color: colors.secondary, fontWeight: '800' }}>›</Text>
              </Pressable>
            );
          })}
        </Card>

        {myCommunities.length > 0 ? (
          <View style={{ gap: 8 }}>
            <Text style={{ color: colors.text, fontSize: 14, fontWeight: '900' }}>{t('community.myCommunities')}</Text>
            {myCommunities.slice(0, 3).map((c) => (
              <Pressable key={c.id} onPress={() => router.push(`/community/${c.id}/chat` as Href)}>
                <Card style={{ gap: 4 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text style={{ color: colors.primary, fontSize: 10, fontWeight: '800' }}>
                      {c.exam_domain?.code ?? 'GENERAL'} • {(c.my_role ?? 'member').toUpperCase()}
                    </Text>
                    <Text style={{ color: colors.emerald, fontSize: 10, fontWeight: '800' }}>
                      {c.is_joined ? 'Open Chat →' : 'Pending'}
                    </Text>
                  </View>
                  <Text style={{ color: colors.text, fontSize: 14, fontWeight: '800' }}>{c.name}</Text>
                  <Text style={{ color: colors.secondary, fontSize: 11 }}>{c.member_count} members</Text>
                </Card>
              </Pressable>
            ))}
          </View>
        ) : null}

        <View style={{ gap: 8 }}>
          <Text style={{ color: colors.text, fontSize: 14, fontWeight: '900' }}>Suggested Communities</Text>
          {suggested.length === 0 ? (
            <EmptyState title="No communities yet" description="Check back soon or discover exam circles." />
          ) : (
            suggested.map((c) => (
              <Pressable key={c.id} onPress={() => router.push(`/community/${c.id}` as Href)}>
                <Card style={{ gap: 4 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text style={{ color: colors.cobalt, fontSize: 10, fontWeight: '800' }}>
                      {c.exam_domain?.code ?? 'GENERAL'} • {c.visibility.toUpperCase()}
                    </Text>
                    <Text style={{ color: colors.secondary, fontSize: 10 }}>{c.member_count} members</Text>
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
    gap: 6,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  quickRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  iconBadge: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(15,23,42,0.55)', justifyContent: 'center', padding: 20 },
  modalCard: { borderRadius: 18, padding: 20, gap: 12 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13 },
});
