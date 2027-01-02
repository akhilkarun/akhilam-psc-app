import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import {
  BookOpen,
  ChevronRight,
  Headphones,
  HelpCircle,
  PlayCircle,
  Zap,
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { AppHeader } from '../../components/ui/AppPrimitives';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { catalogApiService, type TopicDetail } from './services/catalogApiService';

export function TopicHubScreen({ topicId }: { topicId: string }) {
  const router = useRouter();
  const { colors, radius, spacing } = useAppTheme();
  const { language } = useTranslation();
  const isMl = language === 'ml';

  const [topic, setTopic] = useState<TopicDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!topicId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await catalogApiService.fetchTopicDetail(topicId);
      setTopic(data);
    } catch (err) {
      setError((err as ApiError).message ?? 'Unable to load topic details.');
    } finally {
      setLoading(false);
    }
  }, [topicId]);

  useEffect(() => {
    void load();
  }, [load]);

  const title = topic
    ? isMl
      ? topic.name_ml || topic.name_en
      : topic.name_en
    : isMl
      ? 'ടോപ്പിക് സ്റ്റഡി ഹബ്'
      : 'Topic Study Hub';

  const resources = topic
    ? [
        {
          id: 'notes',
          label: isMl ? 'ദ്വിഭാഷാ പഠന നോട്ടുകൾ' : 'Study Materials & Notes',
          subtitle: isMl
            ? `${topic.counts.notes} നോട്ടുകളും PDF-കളും`
            : `${topic.counts.notes} notes & readable PDFs`,
          Icon: BookOpen,
          color: colors.primary,
          bg: colors.primarySoft,
          onPress: () => router.push({ pathname: '/J1', params: { topicId: topic.id } } as Href),
        },
        {
          id: 'video',
          label: isMl ? 'വീഡിയോ ക്ലാസുകൾ' : 'Video Lessons',
          subtitle: isMl ? 'ക്ലാസുകൾ കാണുക' : 'Watch guided topic explanations',
          Icon: PlayCircle,
          color: colors.secondaryBrand,
          bg: colors.secondaryBrandSoft,
          onPress: () => router.push('/classes' as Href),
        },
        {
          id: 'audio',
          label: isMl ? 'ഓഡിയോ പാഠങ്ങൾ' : 'Audio Lessons',
          subtitle: isMl
            ? `${topic.counts.audio_tracks} ഓഡിയോ ട്രാക്കുകൾ`
            : `${topic.counts.audio_tracks} audio summaries available`,
          Icon: Headphones,
          color: colors.accent,
          bg: colors.accentSoft,
          onPress: () => router.push('/classes/audio' as Href),
        },
        {
          id: 'questions',
          label: isMl ? 'ചോദ്യങ്ങൾ പരിശീലിക്കുക' : 'Practice Topic Questions',
          subtitle: isMl
            ? `${topic.counts.questions} ചോദ്യങ്ങൾ`
            : `${topic.counts.questions} verified practice questions`,
          Icon: HelpCircle,
          color: colors.primary,
          bg: colors.primarySoft,
          onPress: () =>
            router.push({
              pathname: '/F5',
              params: { topicId: topic.id, topicName: title },
            } as Href),
        },
      ]
    : [];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }} edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader title={title} subtitle={isMl ? 'പഠന വിഭവങ്ങൾ' : 'Topic Learning Hub'} showBack />

      {loading && !topic ? (
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <LoadingState message={isMl ? 'ടോപ്പിക് ലോഡ് ചെയ്യുന്നു...' : 'Loading topic hub...'} />
        </View>
      ) : error && !topic ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.lg }}>
          <ErrorState title={isMl ? 'ലഭ്യമല്ല' : 'Unable to load topic'} message={error} onRetry={() => void load()} />
        </View>
      ) : !topic ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.lg }}>
          <EmptyState
            title={isMl ? 'ടോപ്പിക് കണ്ടെത്തിയില്ല' : 'Topic not found'}
            description={isMl ? 'ഈ ടോപ്പിക് ലഭ്യമല്ല.' : 'This topic is unavailable.'}
            actionLabel={isMl ? 'തിരികെ' : 'Back'}
            onAction={() => router.back()}
          />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxl, gap: spacing.lg }}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void load()} tintColor={colors.primary} />}
        >
          {/* Topic Mastery Band */}
          <View style={[styles.heroBand, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.lg }]}>
            <Text style={{ color: colors.primary, fontSize: 11, fontWeight: '700', letterSpacing: 0.7 }}>
              {isMl ? `മാസ്റ്ററി: ${Math.round(topic.mastery.pct)}%` : `SYLLABUS TOPIC · ${Math.round(topic.mastery.pct)}% MASTERED`}
            </Text>
            <Text style={{ color: colors.text, fontSize: 19, fontWeight: '800', lineHeight: isMl ? 29 : 25 }}>
              {title}
            </Text>
            {topic.name_ml && !isMl ? (
              <Text style={{ color: colors.secondary, fontSize: 13.5 }}>{topic.name_ml}</Text>
            ) : null}
            <View style={{ height: 5, borderRadius: 3, backgroundColor: colors.surfaceSubtle, overflow: 'hidden', marginTop: 4 }}>
              <View
                style={{
                  height: '100%',
                  width: `${Math.max(4, Math.min(100, topic.mastery.pct))}%`,
                  backgroundColor: colors.secondaryBrand,
                }}
              />
            </View>
          </View>

          {/* Learning Sequence List */}
          <View
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderWidth: 1,
              borderRadius: radius.lg,
              overflow: 'hidden',
            }}
          >
            {resources.map((item, idx) => {
              const Icon = item.Icon;
              const isLast = idx === resources.length - 1;
              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  accessibilityLabel={item.label}
                  onPress={item.onPress}
                  style={({ pressed }) => [
                    styles.hubRow,
                    !isLast && {
                      borderBottomWidth: StyleSheet.hairlineWidth,
                      borderBottomColor: colors.divider,
                    },
                    { backgroundColor: pressed ? colors.surfaceSubtle : 'transparent' },
                  ]}
                >
                  <View style={[styles.iconBox, { backgroundColor: item.bg, borderRadius: radius.md }]}>
                    <Icon size={19} color={item.color} strokeWidth={1.9} />
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={{ color: colors.text, fontSize: 14.5, fontWeight: '700' }}>
                      {item.label}
                    </Text>
                    <Text style={{ color: colors.secondary, fontSize: 12 }}>
                      {item.subtitle}
                    </Text>
                  </View>
                  <ChevronRight size={18} color={colors.textMuted} />
                </Pressable>
              );
            })}
          </View>

          {/* Primary Topic Quiz Action */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isMl ? 'ടോപ്പിക് ക്വിസ് ആരംഭിക്കുക' : 'Start Topic Quiz'}
            onPress={() =>
              router.push({
                pathname: '/topic-quiz',
                params: { topicId: topic.id, topicName: title },
              } as Href)
            }
            style={({ pressed }) => [
              styles.quizCta,
              {
                backgroundColor: colors.buttonPrimaryBg,
                borderRadius: radius.md,
                opacity: pressed ? 0.9 : 1,
              },
            ]}
          >
            <Zap size={18} color={colors.buttonPrimaryText} strokeWidth={2.2} />
            <Text style={{ color: colors.buttonPrimaryText, fontSize: 14.5, fontWeight: '700' }}>
              {isMl ? 'ടോപ്പിക് ക്വിസ് ആരംഭിക്കുക' : 'Start Topic Quiz'}
            </Text>
          </Pressable>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  heroBand: {
    borderWidth: 1,
    padding: 16,
    gap: 6,
  },
  hubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    minHeight: 60,
  },
  iconBox: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quizCta: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 18,
  },
});
