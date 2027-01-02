import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { ChevronRight, ClipboardCheck, Headphones, Video } from 'lucide-react-native';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { AppHeader } from '../../components/ui/AppPrimitives';
import { AppShell } from '../../layouts/AppShell';
import { apiRequest } from '../../services/apiClient';
import { useAppStore } from '../../store/appStore';
import { useAppTheme } from '../../theme';
import type { ApiError, ApiSuccessEnvelope } from '../../types';
import { mockExamApiService, type MockAttemptHistoryItem } from '../mock-tests/services/mockExamApiService';

type HistoryMediaItem = {
  id?: string;
  uuid?: string;
  title_en?: string;
  title_ml?: string;
  progress_pct?: number;
  updated_at?: string;
};

export function LearningHistoryScreen() {
  const router = useRouter();
  const { colors, radius, spacing } = useAppTheme();
  const language = useAppStore((state) => state.language);
  const isMl = language === 'ml';

  const [mocks, setMocks] = useState<MockAttemptHistoryItem[]>([]);
  const [videos, setVideos] = useState<HistoryMediaItem[]>([]);
  const [audio, setAudio] = useState<HistoryMediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [mockRes, videoRes, audioRes] = await Promise.all([
        mockExamApiService.fetchHistory().catch(() => [] as MockAttemptHistoryItem[]),
        apiRequest<ApiSuccessEnvelope<HistoryMediaItem[]>>('/api/v1/classes-continue-watching')
          .then((r) => (Array.isArray(r.data) ? r.data : []))
          .catch(() => [] as HistoryMediaItem[]),
        apiRequest<ApiSuccessEnvelope<HistoryMediaItem[]>>('/api/v1/audio/recently-played')
          .then((r) => (Array.isArray(r.data) ? r.data : []))
          .catch(() => [] as HistoryMediaItem[]),
      ]);
      setMocks(mockRes);
      setVideos(videoRes);
      setAudio(audioRes);
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load learning history.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory().catch(() => undefined);
  }, [loadHistory]);

  const hasAny = mocks.length > 0 || videos.length > 0 || audio.length > 0;

  return (
    <AppShell
      currentScreen="K1"
      header={
        <AppHeader
          title={isMl ? 'പഠന ചരിത്രം' : 'Learning History'}
          subtitle={isMl ? 'അടുത്തിടെ കണ്ട ക്ലാസുകളും പരീക്ഷകളും' : 'Recent exams, videos & audio lessons'}
          showBack
        />
      }
    >
      <View style={{ flex: 1, backgroundColor: colors.canvas }}>
        {loading && !hasAny ? (
          <View style={{ flex: 1, justifyContent: 'center' }}>
            <LoadingState message={isMl ? 'ചരിത്രം ലോഡ് ചെയ്യുന്നു...' : 'Loading learning history...'} />
          </View>
        ) : error && !hasAny ? (
          <View style={{ flex: 1, justifyContent: 'center', padding: spacing.lg }}>
            <ErrorState
              title={isMl ? 'ചരിത്രം ലഭ്യമല്ല' : 'History Unavailable'}
              message={error}
              onRetry={loadHistory}
            />
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxl, gap: spacing.xl }}
            refreshControl={
              <RefreshControl refreshing={loading} onRefresh={loadHistory} tintColor={colors.primary} />
            }
          >
            {!hasAny ? (
              <EmptyState
                title={isMl ? 'പഠന ചരിത്രമൊന്നുമില്ല' : 'No activity yet'}
                description={
                  isMl
                    ? 'ക്ലാസുകൾ കാണുകയോ മോക്ക് ടെസ്റ്റുകൾ എഴുതുകയോ ചെയ്യുമ്പോൾ അവ ഇവിടെ കാണാം.'
                    : 'Your recently watched videos, audio lessons, and mock attempts will appear here.'
                }
                actionLabel={isMl ? 'പരിശീലനം തുടങ്ങുക' : 'Start Practicing'}
                onAction={() => router.push('/practice' as Href)}
              />
            ) : null}

            {mocks.length > 0 ? (
              <View style={{ gap: 8 }}>
                <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>
                  {isMl ? 'മോക്ക് പരീക്ഷകൾ' : 'MOCK TEST ATTEMPTS'}
                </Text>
                <View style={[styles.group, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.lg }]}>
                  {mocks.slice(0, 8).map((item, idx) => (
                    <Pressable
                      key={item.id}
                      accessibilityRole="button"
                      onPress={() => router.push('/G23' as Href)}
                      style={({ pressed }) => [
                        styles.row,
                        idx < Math.min(mocks.length, 8) - 1 && {
                          borderBottomWidth: StyleSheet.hairlineWidth,
                          borderBottomColor: colors.divider,
                        },
                        { backgroundColor: pressed ? colors.surfaceSubtle : 'transparent' },
                      ]}
                    >
                      <View style={[styles.iconBox, { backgroundColor: colors.primarySoft, borderRadius: radius.md }]}>
                        <ClipboardCheck size={17} color={colors.primary} strokeWidth={1.9} />
                      </View>
                      <View style={{ flex: 1, gap: 2 }}>
                        <Text numberOfLines={1} style={{ color: colors.text, fontSize: 14.5, fontWeight: '600' }}>
                          {item.mock_exam?.title_en || 'Mock Exam'}
                        </Text>
                        <Text style={{ color: colors.secondary, fontSize: 12 }}>
                          {item.result ? `Score: ${item.result.net_score.toFixed(1)}` : 'In progress'}
                          {item.submitted_at ? ` · ${item.submitted_at.slice(0, 10)}` : ''}
                        </Text>
                      </View>
                      <ChevronRight size={17} color={colors.textMuted} />
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : null}

            {videos.length > 0 ? (
              <View style={{ gap: 8 }}>
                <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>
                  {isMl ? 'തുടർന്ന് കാണുക' : 'CONTINUE WATCHING'}
                </Text>
                <View style={[styles.group, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.lg }]}>
                  {videos.slice(0, 6).map((item, idx) => {
                    const id = item.uuid || item.id || '';
                    return (
                      <Pressable
                        key={id || idx}
                        accessibilityRole="button"
                        onPress={() => id && router.push(`/classes/${id}` as Href)}
                        style={({ pressed }) => [
                          styles.row,
                          idx < Math.min(videos.length, 6) - 1 && {
                            borderBottomWidth: StyleSheet.hairlineWidth,
                            borderBottomColor: colors.divider,
                          },
                          { backgroundColor: pressed ? colors.surfaceSubtle : 'transparent' },
                        ]}
                      >
                        <View style={[styles.iconBox, { backgroundColor: colors.secondaryBrandSoft, borderRadius: radius.md }]}>
                          <Video size={17} color={colors.secondaryBrand} strokeWidth={1.9} />
                        </View>
                        <View style={{ flex: 1, gap: 2 }}>
                          <Text numberOfLines={1} style={{ color: colors.text, fontSize: 14.5, fontWeight: '600' }}>
                            {(isMl ? item.title_ml || item.title_en : item.title_en) || 'Video Lesson'}
                          </Text>
                          {typeof item.progress_pct === 'number' ? (
                            <Text style={{ color: colors.secondary, fontSize: 12 }}>
                              {Math.round(item.progress_pct)}% watched
                            </Text>
                          ) : null}
                        </View>
                        <ChevronRight size={17} color={colors.textMuted} />
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ) : null}

            {audio.length > 0 ? (
              <View style={{ gap: 8 }}>
                <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>
                  {isMl ? 'അടുത്തിടെ കേട്ടവ' : 'RECENTLY PLAYED AUDIO'}
                </Text>
                <View style={[styles.group, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.lg }]}>
                  {audio.slice(0, 6).map((item, idx) => (
                    <Pressable
                      key={item.uuid || item.id || idx}
                      accessibilityRole="button"
                      onPress={() => router.push('/classes/audio' as Href)}
                      style={({ pressed }) => [
                        styles.row,
                        idx < Math.min(audio.length, 6) - 1 && {
                          borderBottomWidth: StyleSheet.hairlineWidth,
                          borderBottomColor: colors.divider,
                        },
                        { backgroundColor: pressed ? colors.surfaceSubtle : 'transparent' },
                      ]}
                    >
                      <View style={[styles.iconBox, { backgroundColor: colors.accentSoft, borderRadius: radius.md }]}>
                        <Headphones size={17} color={colors.accent} strokeWidth={1.9} />
                      </View>
                      <View style={{ flex: 1, gap: 2 }}>
                        <Text numberOfLines={1} style={{ color: colors.text, fontSize: 14.5, fontWeight: '600' }}>
                          {(isMl ? item.title_ml || item.title_en : item.title_en) || 'Audio Lesson'}
                        </Text>
                      </View>
                      <ChevronRight size={17} color={colors.textMuted} />
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : null}
          </ScrollView>
        )}
      </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    paddingHorizontal: 4,
  },
  group: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    minHeight: 56,
  },
  iconBox: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
