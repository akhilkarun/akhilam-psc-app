import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { BookOpen, ChevronRight, Search } from 'lucide-react-native';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { AppHeader } from '../../components/ui/AppPrimitives';
import { AppShell } from '../../layouts/AppShell';
import { useAppStore } from '../../store/appStore';
import { useOnboardingStore } from '../../store/onboardingStore';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { catalogApiService, type SubjectItem } from './services/catalogApiService';

export function SubjectsScreen() {
  const router = useRouter();
  const { colors, radius, spacing } = useAppTheme();
  const language = useAppStore((state) => state.language);
  const primaryExamId = useOnboardingStore((state) => state.primaryExamId);
  const isMl = language === 'ml';

  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSubjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await catalogApiService.fetchSubjects(primaryExamId || undefined);
      setSubjects(data);
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load subjects.');
    } finally {
      setLoading(false);
    }
  }, [primaryExamId]);

  useEffect(() => {
    loadSubjects().catch(() => undefined);
  }, [loadSubjects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return subjects;
    return subjects.filter((s) =>
      `${s.name_en} ${s.name_ml ?? ''}`.toLowerCase().includes(q),
    );
  }, [subjects, query]);

  return (
    <AppShell
      currentScreen="D1"
      header={
        <AppHeader
          title={isMl ? 'വിഷയങ്ങൾ' : 'Subjects'}
          subtitle={
            isMl ? 'വിഷയവും അധ്യായവും തിരഞ്ഞെടുക്കുക' : 'Browse subjects, chapters & topics'
          }
          showBack
        />
      }
    >
      <View style={{ flex: 1, backgroundColor: colors.canvas }}>
        <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm }}>
          <View
            style={[
              styles.searchWrap,
              {
                backgroundColor: colors.inputBg,
                borderColor: colors.inputBorder,
                borderRadius: radius.md,
              },
            ]}
          >
            <Search size={17} color={colors.textMuted} strokeWidth={1.9} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={isMl ? 'വിഷയം തിരയുക...' : 'Search subjects...'}
              placeholderTextColor={colors.inputPlaceholder}
              accessibilityLabel="Search subjects"
              style={{
                flex: 1,
                color: colors.inputText,
                fontSize: 14,
                paddingVertical: 10,
              }}
            />
          </View>
        </View>

        {loading && subjects.length === 0 ? (
          <View style={{ flex: 1, justifyContent: 'center' }}>
            <LoadingState message={isMl ? 'വിഷയങ്ങൾ ലോഡ് ചെയ്യുന്നു...' : 'Loading subjects...'} />
          </View>
        ) : error && subjects.length === 0 ? (
          <View style={{ flex: 1, justifyContent: 'center', padding: spacing.lg }}>
            <ErrorState
              title={isMl ? 'വിഷയങ്ങൾ ലഭ്യമല്ല' : 'Subjects Unavailable'}
              message={error}
              onRetry={loadSubjects}
            />
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={{
              padding: spacing.lg,
              paddingTop: spacing.sm,
              paddingBottom: spacing.xxl,
              gap: spacing.md,
            }}
            refreshControl={
              <RefreshControl refreshing={loading} onRefresh={loadSubjects} tintColor={colors.primary} />
            }
          >
            {filtered.length === 0 ? (
              <EmptyState
                title={isMl ? 'വിഷയങ്ങളൊന്നും കണ്ടെത്തിയില്ല' : 'No subjects found'}
                description={
                  query.trim()
                    ? isMl
                      ? 'മറ്റൊരു വാക്ക് ഉപയോഗിച്ച് തിരയുക.'
                      : 'Try searching with a different keyword.'
                    : isMl
                      ? 'ഈ പരീക്ഷയ്ക്ക് പ്രസിദ്ധീകരിച്ച വിഷയങ്ങളില്ല.'
                      : 'No published subjects are available yet.'
                }
              />
            ) : (
              <View
                style={{
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderWidth: 1,
                  borderRadius: radius.lg,
                  overflow: 'hidden',
                }}
              >
                {filtered.map((subject, idx) => {
                  const title = isMl
                    ? subject.name_ml || subject.name_en
                    : subject.name_en;
                  const chaptersCount = subject.chapters?.length ?? subject.chapters_count ?? 0;
                  const isLast = idx === filtered.length - 1;
                  return (
                    <Pressable
                      key={subject.id}
                      accessibilityRole="button"
                      accessibilityLabel={title}
                      onPress={() => router.push(`/subjects/${subject.id}` as Href)}
                      style={({ pressed }) => [
                        styles.row,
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
                          { backgroundColor: colors.primarySoft, borderRadius: radius.md },
                        ]}
                      >
                        <BookOpen size={18} color={colors.primary} strokeWidth={1.9} />
                      </View>
                      <View style={{ flex: 1, gap: 2 }}>
                        <Text style={{ color: colors.text, fontSize: 15, fontWeight: '700' }}>
                          {title}
                        </Text>
                        <Text style={{ color: colors.secondary, fontSize: 12 }}>
                          {isMl ? `${chaptersCount} അധ്യായങ്ങൾ` : `${chaptersCount} chapters`}
                        </Text>
                      </View>
                      <ChevronRight size={18} color={colors.textMuted} strokeWidth={1.8} />
                    </Pressable>
                  );
                })}
              </View>
            )}
          </ScrollView>
        )}
      </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    minHeight: 46,
  },
  row: {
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
});
