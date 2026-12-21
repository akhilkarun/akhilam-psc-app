import { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, RefreshControl, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Bell, MessageSquare, QrCode, Shield, Trophy, Users } from 'lucide-react-native';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { AppHeader, Card, LanguageToggle, PrimaryButton } from '../../components/ui/AppPrimitives';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { type CommunityItem, communityApiService } from './services/communityApiService';

export function CommunityDetailScreen({ communityId }: { communityId: string }) {
  const router = useRouter();
  const { colors, spacing } = useAppTheme();
  const { t } = useTranslation();

  const [community, setCommunity] = useState<CommunityItem | null>(null);
  const [invite, setInvite] = useState<{ code: string; deep_link: string; qr_payload: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!communityId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await communityApiService.fetchCommunity(communityId);
      setCommunity(data);
      if (data.is_joined) {
        communityApiService.fetchInvite(communityId).then(setInvite).catch(() => undefined);
      }
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load community details.');
    } finally {
      setLoading(false);
    }
  }, [communityId]);

  useEffect(() => {
    load().catch(() => undefined);
  }, [load]);

  const handleJoin = async () => {
    if (!community || busy) return;
    setBusy(true);
    try {
      await communityApiService.joinCommunity(community.id);
      await load();
    } catch (err) {
      Alert.alert('Unable to Join', (err as ApiError).message || 'Try again later.');
    } finally {
      setBusy(false);
    }
  };

  const handleLeave = () => {
    if (!community || busy) return;
    Alert.alert('Leave Community?', `Leave ${community.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Leave',
        style: 'destructive',
        onPress: () => {
          setBusy(true);
          communityApiService
            .leaveCommunity(community.id)
            .then(() => load())
            .catch((err) => Alert.alert('Error', (err as ApiError).message || 'Cannot leave community.'))
            .finally(() => setBusy(false));
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }} edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title={community?.name ?? 'Community Details'}
        subtitle={community ? `${community.member_count} members • ${community.visibility.toUpperCase()}` : ''}
        showBack
        right={<LanguageToggle />}
      />

      {loading && !community ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <LoadingState message="Loading community..." />
        </View>
      ) : error && !community ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <ErrorState title="Unavailable" message={error} onRetry={load} />
        </View>
      ) : !community ? (
        <EmptyState title="Community not found" description="This community is unavailable." />
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: spacing.md, gap: 12, flexGrow: 1 }}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
        >
          <Card style={{ gap: 8 }}>
            <Text style={{ color: colors.primary, fontSize: 10, fontWeight: '800' }}>
              {community.exam_domain?.code ?? 'GENERAL'} • {community.visibility.toUpperCase()}
            </Text>
            <Text style={{ color: colors.text, fontSize: 17, fontWeight: '900' }}>{community.name}</Text>
            {community.description ? (
              <Text style={{ color: colors.secondary, fontSize: 12, lineHeight: 18 }}>{community.description}</Text>
            ) : null}
            {community.rules ? (
              <View style={[styles.rulesBox, { backgroundColor: colors.slate100 }]}>
                <Text style={{ color: colors.text, fontSize: 11, fontWeight: '800' }}>Community Rules</Text>
                <Text style={{ color: colors.secondary, fontSize: 11, lineHeight: 16 }}>{community.rules}</Text>
              </View>
            ) : null}

            {community.is_joined ? (
              <PrimaryButton label="Open Group Chat →" onPress={() => router.push(`/community/${community.id}/chat` as Href)} />
            ) : community.my_status === 'pending' ? (
              <PrimaryButton label="Request Pending Approval" disabled onPress={() => undefined} />
            ) : (
              <PrimaryButton
                label={community.visibility === 'approval' ? t('community.requestJoin') : t('community.join')}
                loading={busy}
                onPress={handleJoin}
              />
            )}
          </Card>

          {community.is_joined ? (
            <>
              <Card style={{ padding: 0, overflow: 'hidden' }}>
                {[
                  { label: t('community.discussions') + ' & ' + t('community.pollsBattles'), icon: Trophy, route: `/community/${community.id}/engage` },
                  { label: t('community.members'), icon: Users, route: `/community/${community.id}/members` },
                  ...(['owner', 'admin', 'moderator'].includes(community.my_role ?? '')
                    ? [{ label: t('community.moderation'), icon: Shield, route: `/community/${community.id}/moderation` }]
                    : []),
                  { label: t('community.notifSettings'), icon: Bell, route: `/community/${community.id}/moderation?tab=notifications` },
                ].map((row, idx) => {
                  const Icon = row.icon;
                  return (
                    <Pressable
                      key={row.label}
                      onPress={() => router.push(row.route as Href)}
                      style={[styles.navRow, idx < 3 && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border }]}
                    >
                      <Icon size={17} color={colors.primary} />
                      <Text style={{ color: colors.text, fontSize: 13, fontWeight: '700', flex: 1 }}>{row.label}</Text>
                      <Text style={{ color: colors.secondary }}>›</Text>
                    </Pressable>
                  );
                })}
              </Card>

              {invite ? (
                <Card style={{ gap: 8 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <QrCode size={16} color={colors.primary} />
                    <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>Invite Link & QR Code</Text>
                  </View>
                  <Text style={{ color: colors.cobalt, fontSize: 13, fontWeight: '900' }}>Code: {invite.code}</Text>
                  <Text style={{ color: colors.secondary, fontSize: 11 }}>{invite.deep_link}</Text>
                  <PrimaryButton
                    label="Share Invite Link"
                    variant="secondary"
                    onPress={() => Share.share({ message: `Join ${community.name} on AKHILAM!\nCode: ${invite.code}\n${invite.deep_link}` })}
                  />
                </Card>
              ) : null}

              {community.my_role !== 'owner' ? (
                <PrimaryButton label={t('community.leave')} variant="danger" onPress={handleLeave} />
              ) : null}
            </>
          ) : null}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  rulesBox: { padding: 10, borderRadius: 10, gap: 4 },
  navRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
});
