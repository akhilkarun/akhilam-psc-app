import { useCallback, useEffect, useState } from 'react';
import { Alert, ScrollView, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState, LoadingState } from '../../components/feedback/StateViews';
import { AppHeader, Card, LanguageToggle, PrimaryButton } from '../../components/ui/AppPrimitives';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { type CommunityNotificationPrefs, communityApiService } from './services/communityApiService';

export function CommunitySettingsAndModScreen({
  communityId,
  mode,
}: {
  communityId?: string;
  mode: 'moderation' | 'notifications' | 'guidelines';
}) {
  const { colors, spacing } = useAppTheme();
  const { t } = useTranslation();

  const [prefs, setPrefs] = useState<CommunityNotificationPrefs | null>(null);
  const [reports, setReports] = useState<Array<{ id: string; reportable_type: string; reason: string; status: string; reporter_name?: string }>>([]);
  const [blocked, setBlocked] = useState<Array<{ id: string; name: string }>>([]);
  const [loading, setLoading] = useState(mode !== 'guidelines');

  const load = useCallback(async () => {
    if (mode === 'guidelines') return;
    setLoading(true);
    try {
      if (mode === 'notifications') {
        const p = communityId
          ? await communityApiService.fetchGroupNotificationSettings(communityId)
          : await communityApiService.fetchGlobalNotificationSettings();
        setPrefs(p);
      } else {
        const [blk, rep] = await Promise.all([
          communityApiService.fetchBlockedUsers(),
          communityId ? communityApiService.fetchReports(communityId).catch(() => []) : Promise.resolve([]),
        ]);
        setBlocked(blk);
        setReports(rep);
        if (communityId) {
          setPrefs(await communityApiService.fetchGroupNotificationSettings(communityId).catch(() => null));
        }
      }
    } finally {
      setLoading(false);
    }
  }, [communityId, mode]);

  useEffect(() => {
    load().catch(() => undefined);
  }, [load]);

  const togglePref = async (key: 'mentions' | 'announcements' | 'all_messages' | 'polls' | 'battles', val: boolean) => {
    const next = { ...(prefs ?? { mentions: true, announcements: true, all_messages: true, polls: true, battles: true, muted_until: null, is_muted: false }), [key]: val };
    setPrefs(next);
    if (communityId) {
      await communityApiService.updateGroupNotificationSettings(communityId, { [key]: val }).catch(() => undefined);
    } else {
      await communityApiService.updateGlobalNotificationSettings({ [key]: val }).catch(() => undefined);
    }
  };

  const title =
    mode === 'guidelines'
      ? t('community.guidelines')
      : mode === 'notifications'
        ? t('community.notifSettings')
        : t('community.moderation');

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }} edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader title={title} subtitle="Group Safety & Controls" showBack right={<LanguageToggle />} />
      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <LoadingState message="Loading settings..." />
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 12 }}>
          {mode === 'guidelines' ? (
            <Card style={{ gap: 10 }}>
              <Text style={{ color: colors.text, fontSize: 15, fontWeight: '900' }}>AKHILAM Study Community Guidelines</Text>
              <Text style={{ color: colors.secondary, fontSize: 12, lineHeight: 19 }}>
                1. Group study only: private 1-on-1 messaging is disabled across all communities for student safety.{'\n'}
                2. Respect fellow aspirants and mentors; harassment, spam, or off-topic promotions result in immediate mute or ban.{'\n'}
                3. Share verified SCERT, NCERT, or official exam notifications only.
              </Text>
            </Card>
          ) : null}

          {prefs ? (
            <Card style={{ gap: 12 }}>
              <Text style={{ color: colors.text, fontSize: 14, fontWeight: '800' }}>{t('community.notifSettings')}</Text>
              {(
                [
                  ['mentions', 'Mentions'],
                  ['announcements', 'Pinned Announcements'],
                  ['all_messages', 'All Group Messages'],
                  ['polls', 'Polls'],
                  ['battles', 'Quiz Battles'],
                ] as const
              ).map(([key, label]) => (
                <View key={key} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={{ color: colors.text, fontSize: 13 }}>{label}</Text>
                  <Switch value={Boolean(prefs[key])} onValueChange={(v) => void togglePref(key, v)} />
                </View>
              ))}
              {communityId ? (
                <PrimaryButton
                  label={prefs.is_muted ? 'Unmute Group Notifications' : 'Mute Group for 24 Hours'}
                  variant="secondary"
                  onPress={() =>
                    communityApiService
                      .updateGroupNotificationSettings(communityId, { muted_hours: prefs.is_muted ? 0 : 24 })
                      .then(setPrefs)
                  }
                />
              ) : null}
            </Card>
          ) : null}

          {mode === 'moderation' ? (
            <>
              <Card style={{ gap: 8 }}>
                <Text style={{ color: colors.text, fontSize: 14, fontWeight: '800' }}>Moderation Reports ({reports.length})</Text>
                {reports.length === 0 ? (
                  <EmptyState title="No pending reports" description="Group reports appear here for moderators." />
                ) : (
                  reports.map((r) => (
                    <View key={r.id} style={{ gap: 4, paddingVertical: 6, borderTopWidth: 1, borderTopColor: colors.border }}>
                      <Text style={{ color: colors.text, fontSize: 12, fontWeight: '700' }}>
                        {r.reportable_type.toUpperCase()} • {r.reason} ({r.status})
                      </Text>
                      {r.status === 'pending' ? (
                        <View style={{ flexDirection: 'row', gap: 8 }}>
                          <View style={{ flex: 1 }}>
                            <PrimaryButton
                              label="Resolve"
                              onPress={() =>
                                communityApiService
                                  .resolveReport(r.id, 'resolved', 'Reviewed')
                                  .then(() => load())
                                  .catch((err) => Alert.alert('Error', (err as ApiError).message || 'Could not resolve report.'))
                              }
                            />
                          </View>
                          <View style={{ flex: 1 }}>
                            <PrimaryButton
                              label="Dismiss"
                              variant="secondary"
                              onPress={() =>
                                communityApiService
                                  .resolveReport(r.id, 'dismissed', 'Dismissed')
                                  .then(() => load())
                                  .catch((err) => Alert.alert('Error', (err as ApiError).message || 'Could not dismiss report.'))
                              }
                            />
                          </View>
                        </View>
                      ) : null}
                    </View>
                  ))
                )}
              </Card>

              <Card style={{ gap: 8 }}>
                <Text style={{ color: colors.text, fontSize: 14, fontWeight: '800' }}>Blocked Users ({blocked.length})</Text>
                {blocked.length === 0 ? (
                  <Text style={{ color: colors.secondary, fontSize: 12 }}>You have not blocked any members.</Text>
                ) : (
                  blocked.map((u) => (
                    <View key={u.id} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Text style={{ color: colors.text, fontSize: 12, fontWeight: '700' }}>{u.name}</Text>
                      {communityId ? (
                        <PrimaryButton
                          label="Unblock"
                          variant="secondary"
                          onPress={() =>
                            communityApiService
                              .unblockUser(communityId, u.id)
                              .then(() => load())
                              .catch((err) => Alert.alert('Error', (err as ApiError).message || 'Could not unblock user.'))
                          }
                        />
                      ) : null}
                    </View>
                  ))
                )}
              </Card>
            </>
          ) : null}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
