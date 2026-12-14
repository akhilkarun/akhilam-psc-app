import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ErrorState, LoadingState } from '../../../src/components/feedback/StateViews';
import { AppHeader } from '../../../src/components/ui/AppPrimitives';
import { communityApiService } from '../../../src/features/community/services/communityApiService';
import { useAppTheme } from '../../../src/theme';
import type { ApiError } from '../../../src/types';

export default function CommunityInviteJoinRoute() {
  const { code } = useLocalSearchParams<{ code?: string }>();
  const router = useRouter();
  const { colors, spacing } = useAppTheme();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!code) {
      setError('Invalid invite code.');
      return;
    }
    communityApiService
      .joinByInvite(code)
      .then((c) => router.replace(`/community/${c.id}/chat` as Href))
      .catch((err) => setError((err as ApiError).message || 'Invite link is invalid or expired.'));
  }, [code, router]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }}>
      <AppHeader title="Joining Community" showBack />
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        {error ? (
          <ErrorState title="Invite Invalid" message={error} onRetry={() => router.replace('/community' as Href)} />
        ) : (
          <LoadingState message="Joining study community..." />
        )}
      </View>
    </SafeAreaView>
  );
}
