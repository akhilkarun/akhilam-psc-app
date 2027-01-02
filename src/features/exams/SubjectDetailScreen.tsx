import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { BookText, ChevronRight, FileText, HelpCircle } from 'lucide-react-native';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { AppHeader } from '../../components/ui/AppPrimitives';
import { AppShell } from '../../layouts/AppShell';
import { useAppStore } from '../../store/appStore';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { catalogApiService, type SubjectDetail } from './services/catalogApiService';

export function SubjectDetailScreen({ subjectId }: { subjectId: string }) {
  const router = useRouter();
  const { colors, radius, spacing } = useAppTheme();
  const language = useAppStore((state) => state.language);
  const isMl = language === 'ml';

  const [subject, setSubject] = useState<SubjectDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSubject = useCallback(async () => {
    if (!subjectId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await catalogApiService.fetchSubjectDetail(subjectId);
      setSubject(data);
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load subject details.');
    } finally {
      setLoading(false);
    }
  }, [subjectId]);

  useEffect(() => {
    loadSubject().catch(() => undefined);
  }, [loadSubject]);

  const title = subject
    ? isMl
      ? subject.name_ml || subject.name_en
      : subject.name_en
    : isMl
      ? 'വിഷയ വിശദാംശങ്ങൾ'
      : 'Subject Details';

  return (
    <AppShell
      currentScreen="D1"
      header={
        <AppHeader
          title={title}
          subtitle={
            subject
              ? isMl
                ? `${subject.chapter_count} അധ്യായങ്ങൾ · ${subject.topic_count} വിഷയഭാഗങ്ങൾ`
                : `${subject.chapter_count} chapters · ${subject.topic_count} topics`
              : undefined
          }
          showBack
        />
      }
    >
      <View style={{ flex: 1, backgroundColor: colors.canvas }}>
        {loading && !subject ? (
          <View style={{ flex: 1, justifyContent: 'center' }}>
            <LoadingState message={isMl ? 'വിഷയം ലോഡ് ചെയ്യുന്നു...' : 'Loading subject...'} />
          </View>
        ) : error && !subject ? (
          <View style={{ flex: 1, justifyContent: 'center', padding: spacing.lg }}>
            <ErrorState
              title={isMl ? 'വിഷയം ലഭ്യമല്ല' : 'Subject Unavailable'}
              message={error}
              onRetry={loadSubject}
            />
          </View>
        ) : !subject ? (
          <View style={{ flex: 1, justifyContent: 'center', padding: spacing.lg }}>
            <EmptyState
              title={isMl ? 'വിഷയം കണ്ടെത്തിയില്ല' : 'Subject not found'}
              description={
                isMl
                  ? 'തിരഞ്ഞെടുത്ത വിഷയം ഇപ്പോൾ ലഭ്യമല്ല.'
                  : 'The selected subject is currently unavailable.'
              }
              actionLabel={isMl ? 'തിരികെ' : 'Go Back'}
              onAction={() => router.back()}
            />
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={{
              padding: spacing.lg,
              paddingBottom: spacing.xxl,
              gap: spacing.xl,
            }}
            refreshControl={
              <RefreshControl refreshing={loading} onRefresh={loadSubject} tintColor={colors.primary} />
            }
          >
            {/* Subject Overview Band */}
            <View
              style={[
                styles.heroBand,
                {
                  backgroundColor: colors.primary,
                  borderRadius: radius.lg,
                },
              ]}
            >
              <Text style={styles.heroTitle}>{title}</Text>
              <View style={styles.statsRow}>
                <View style={styles.statPill}>
                  <Text style={styles.statText}>
                    {subject.chapter_count} {isMl ? 'അധ്യായങ്ങൾ' : 'Chapters'}
                  </Text>
                </View>
                <View style={styles.statPill}>
                  <Text style={styles.statText}>
                    {subject.topic_count} {isMl ? 'ടോപ്പിക്കുകൾ' : 'Topics'}
                  </Text>
                </View>
                <View style={styles.statPill}>
                  <Text style={styles.statText}>
                    {subject.question_count} {isMl ? 'ചോദ്യങ്ങൾ' : 'Qs'}
                  </Text>
                </View>
              </View>
            </View>

            {/* Chapters & Topics */}
            {subject.chapters.length === 0 ? (
              <EmptyState
                title={isMl ? 'അധ്യായങ്ങളൊന്നും ചേർത്തിട്ടില്ല' : 'No chapters yet'}
                description={
                  isMl
                    ? 'ഈ വിഷയത്തിന് അധ്യായങ്ങൾ ഉടൻ ലഭ്യമാകും.'
                    : 'Chapters for this subject will appear here once published.'
                }
              />
            ) : (
              subject.chapters.map((chapter) => {
                const chapterTitle = isMl
                  ? chapter.name_ml || chapter.name_en
                  : chapter.name_en;
                return (
                  <View key={chapter.id} style={{ gap: 8 }}>
                    <View style={{ paddingHorizontal: 4, gap: 2 }}>
                      <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>
                        {chapterTitle}
                      </Text>
                      {chapter.textbook_ref ? (
                        <Text style={{ color: colors.textMuted, fontSize: 12 }}>
                          {chapter.textbook_ref}
                        </Text>
                      ) : null}
                    </View>

                    <View
                      style={{
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                        borderWidth: 1,
                        borderRadius: radius.lg,
                        overflow: 'hidden',
                      }}
                    >
                      {chapter.topics.length === 0 ? (
                        <View style={{ padding: 14 }}>
                          <Text style={{ color: colors.secondary, fontSize: 13 }}>
                            {isMl ? 'ടോപ്പിക്കുകൾ ലഭ്യമല്ല.' : 'No topics published yet.'}
                          </Text>
                        </View>
                      ) : (
                        chapter.topics.map((topic, idx) => {
                          const topicTitle = isMl
                            ? topic.name_ml || topic.name_en
                            : topic.name_en;
                          const isLast = idx === chapter.topics.length - 1;
                          return (
                            <Pressable
                              key={topic.id}
                              accessibilityRole="button"
                              accessibilityLabel={topicTitle}
                              onPress={() => router.push(`/topics/${topic.id}` as Href)}
                              style={({ pressed }) => [
                                styles.topicRow,
                                !isLast && {
                                  borderBottomWidth: StyleSheet.hairlineWidth,
                                  borderBottomColor: colors.divider,
                                },
                                { backgroundColor: pressed ? colors.surfaceSubtle : 'transparent' },
                              ]}
                            >
                              <View
                                style={[
                                  styles.iconBox,
                                  { backgroundColor: colors.secondaryBrandSoft, borderRadius: radius.md },
                                ]}
                              >
                                <BookText size={17} color={colors.secondaryBrand} strokeWidth={1.9} />
                              </View>
                              <View style={{ flex: 1, gap: 4 }}>
                                <Text style={{ color: colors.text, fontSize: 14.5, fontWeight: '600' }}>
                                  {topicTitle}
                                </Text>
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                                    <FileText size={12} color={colors.textMuted} />
                                    <Text style={{ color: colors.secondary, fontSize: 11.5 }}>
                                      {topic.notes_count} {isMl ? 'നോട്ട്' : 'notes'}
                                    </Text>
                                  </View>
                                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                                    <HelpCircle size={12} color={colors.textMuted} />
                                    <Text style={{ color: colors.secondary, fontSize: 11.5 }}>
                                      {topic.question_count} {isMl ? 'ചോദ്യങ്ങൾ' : 'Qs'}
                                    </Text>
                                  </View>
                                  {topic.mastery_pct > 0 ? (
                                    <Text style={{ color: colors.success, fontSize: 11.5, fontWeight: '700' }}>
                                      {Math.round(topic.mastery_pct)}%
                                    </Text>
                                  ) : null}
                                </View>
                              </View>
                              <ChevronRight size={18} color={colors.textMuted} strokeWidth={1.8} />
                            </Pressable>
                          );
                        })
                      )}
                    </View>
                  </View>
                );
              })
            )}
          </ScrollView>
        )}
      </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  heroBand: {
    padding: 18,
    gap: 12,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: '800',
  },
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  statPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  statText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  topicRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    minHeight: 58,
  },
  iconBox: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
