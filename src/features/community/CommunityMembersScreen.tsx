import { useCallback, useEffect, useState } from 'react';
import { Alert, Modal, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { AppHeader, Card, LanguageToggle, PrimaryButton } from '../../components/ui/AppPrimitives';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { type CommunityMemberItem, communityApiService } from './services/communityApiService';

export function CommunityMembersScreen({ communityId }: { communityId: string }) {
  const { colors, radius, spacing } = useAppTheme();
  const { t } = useTranslation();

  const [q, setQ] = useState('');
  const [members, setMembers] = useState<CommunityMemberItem[]>([]);
  const [selected, setSelected] = useState<CommunityMemberItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!communityId) return;
    setLoading(true);
    setError(null);
    try {
      setMembers(await communityApiService.fetchMembers(communityId, { q: q.trim() || undefined }));
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load members.');
    } finally {
      setLoading(false);
    }
  }, [communityId, q]);

  useEffect(() => {
    const timer = setTimeout(() => {
      load().catch(() => undefined);
    }, 250);
    return () => clearTimeout(timer);
  }, [load]);

  const openProfile = async (userId: string) => {
    try {
      const profile = await communityApiService.fetchMemberProfile(communityId, userId);
      setSelected(profile);
    } catch (err) {
      Alert.alert('Profile Unavailable', (err as ApiError).message || 'Unable to load member profile.');
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }} edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader title={t('community.members')} subtitle="Public Profiles Only • No DMs" showBack right={<LanguageToggle />} />
      <ScrollView
        contentContainerStyle={{ padding: spacing.md, gap: 10, flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
      >
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Search members..."
          placeholderTextColor={colors.secondary}
          style={[styles.input, { borderColor: colors.border, backgroundColor: colors.surface, color: colors.text, borderRadius: radius.md }]}
        />

        {loading && members.length === 0 ? (
          <LoadingState message="Loading members..." />
        ) : error && members.length === 0 ? (
          <ErrorState title="Unavailable" message={error} onRetry={load} />
        ) : members.length === 0 ? (
          <EmptyState title="No members found" description="Try another name." />
        ) : (
          members.map((m) => (
            <Pressable key={m.id} onPress={() => void openProfile(m.id)}>
              <Card style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View>
                  <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>{m.name}</Text>
                  <Text style={{ color: colors.secondary, fontSize: 11 }}>{m.district ?? 'Kerala'}</Text>
                </View>
                <Text style={{ color: colors.primary, fontSize: 10, fontWeight: '900' }}>{m.role.toUpperCase()}</Text>
              </Card>
            </Pressable>
          ))
        )}
      </ScrollView>

      {/* MOB-112 Public-only Member Profile Modal — NO DM button */}
      <Modal transparent visible={selected !== null} animationType="fade" onRequestClose={() => setSelected(null)}>
        <Pressable onPress={() => setSelected(null)} style={styles.modalOverlay}>
          <Pressable onPress={() => undefined} style={[styles.modalCard, { backgroundColor: colors.surface }]}>
            {selected ? (
              <>
                <Text style={{ color: colors.text, fontSize: 17, fontWeight: '900' }}>{selected.name}</Text>
                <Text style={{ color: colors.primary, fontSize: 11, fontWeight: '800' }}>
                  {selected.role.toUpperCase()} • {selected.district ?? 'Kerala'}
                </Text>
                <Text style={{ color: colors.secondary, fontSize: 11 }}>{t('community.noDmNotice')}</Text>
                <PrimaryButton
                  label="Report Member"
                  variant="secondary"
                  onPress={() => {
                    communityApiService
                      .submitReport({ community_id: communityId, reportable_type: 'member', reportable_id: selected.id, reason: 'Abusive behavior' })
                      .then(() => Alert.alert('Reported', 'Member report submitted.'))
                      .catch((err) => Alert.alert('Error', (err as ApiError).message || 'Could not submit report.'));
                    setSelected(null);
                  }}
                />
                <PrimaryButton
                  label="Block Member"
                  variant="danger"
                  onPress={() => {
                    communityApiService
                      .blockUser(communityId, selected.id)
                      .then(() => Alert.alert('Blocked', 'Messages from this user are now hidden for you.'))
                      .catch((err) => Alert.alert('Error', (err as ApiError).message || 'Could not block user.'));
                    setSelected(null);
                  }}
                />
              </>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  input: { borderWidth: 1, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(15,23,42,0.55)', justifyContent: 'center', padding: 24 },
  modalCard: { borderRadius: 18, padding: 20, gap: 10 },
});
