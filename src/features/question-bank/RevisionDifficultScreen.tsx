import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { EmptyState, LoadingState } from '../../components/feedback/StateViews';
import { Card, PrimaryButton } from '../../components/ui/AppPrimitives';
import { screenHref } from '../../config/routes';
import { useAppStore } from '../../store/appStore';
import { useAppTheme } from '../../theme';
import { type ServerBookmark, workspaceApiService } from '../notes/services/workspaceApiService';

export function RevisionDifficultScreen() {
  const router = useRouter();
  const { colors, spacing } = useAppTheme();
  const localBookmarks = useAppStore((state) => state.bookmarks);
  const [serverBookmarks, setServerBookmarks] = useState<ServerBookmark[]>([]);
  const [loading, setLoading] = useState(true);

  const loadBookmarks = useCallback(async () => {
    setLoading(true);
    try {
      const list = await workspaceApiService.fetchBookmarks('question');
      setServerBookmarks(list);
    } catch {
      // Fallback to local bookmarks when offline
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookmarks().catch(() => undefined);
  }, [loadBookmarks]);

  const totalCount = serverBookmarks.length > 0 ? serverBookmarks.length : localBookmarks.length;

  if (loading && totalCount === 0) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <LoadingState message="Loading saved revision items..." />
      </View>
    );
  }

  if (totalCount === 0) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <EmptyState
          title="No saved revision items"
          description="Bookmark questions during topic practice to review them here."
          actionLabel="Open Question Bank"
          onAction={() => router.push(screenHref('F1'))}
        />
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={{ padding: spacing.md, gap: 10, flexGrow: 1 }}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={loadBookmarks} />}
    >
      <Card style={{ gap: 6 }}>
        <Text style={{ color: colors.text, fontSize: 14, fontWeight: '800' }}>
          Saved Revision Questions ({totalCount})
        </Text>
        <Text style={{ color: colors.secondary, fontSize: 11 }}>
          Synced with your account bookmarks. Tap below to practice.
        </Text>
      </Card>
      <PrimaryButton label="Mistake & Difficult Pool →" variant="secondary" onPress={() => router.push('/bookmarks/mistakes' as Href)} />
      <PrimaryButton label="Practice Question Bank" onPress={() => router.push(screenHref('F1'))} />
    </ScrollView>
  );
}
