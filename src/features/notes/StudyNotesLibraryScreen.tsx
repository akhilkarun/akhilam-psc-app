import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import {
  ChevronRight,
  Download,
  FileText,
  Headphones,
  NotebookPen,
  Sparkles,
} from 'lucide-react-native';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { Card, SectionTitle } from '../../components/ui/AppPrimitives';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { type StudyMaterialItem, studyMaterialsApiService } from '../pyq/services/studyMaterialsApiService';
import { type AudiobookItem, mediaApiService } from '../media/services/mediaApiService';

type FilterTab = 'all' | 'note' | 'revision' | 'audio';

export function StudyNotesLibraryScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ topicId?: string }>();
  const topicId = typeof params.topicId === 'string' && params.topicId.trim() ? params.topicId.trim() : undefined;
  const { dark, colors, spacing } = useAppTheme();
  const { language } = useTranslation();
  const [filter, setFilter] = useState<FilterTab>('all');
  const [materials, setMaterials] = useState<StudyMaterialItem[]>([]);
  const [audiobooks, setAudiobooks] = useState<AudiobookItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadMaterials = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [mats, audio] = await Promise.all([
        studyMaterialsApiService.fetchMaterials(topicId ? { topic_id: topicId } : undefined),
        mediaApiService.fetchAudiobooks().catch(() => [] as AudiobookItem[]),
      ]);
      setMaterials(mats);
      setAudiobooks(audio);
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load study materials.');
    } finally {
      setLoading(false);
    }
  }, [topicId]);

  useEffect(() => {
    loadMaterials().catch(() => undefined);
  }, [loadMaterials]);

  const filteredMaterials = useMemo(() => {
    if (filter === 'audio') return [];
    if (filter === 'note') return materials.filter((m) => m.type === 'note' || m.type === 'short_note' || m.type === 'pdf');
    if (filter === 'revision') return materials.filter((m) => m.type === 'revision');
    return materials;
  }, [filter, materials]);

  const showAudio = filter === 'all' || filter === 'audio';

  if (loading && materials.length === 0 && audiobooks.length === 0) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <LoadingState message="Loading study notes & audiobooks..." />
      </View>
    );
  }

  if (error && materials.length === 0 && audiobooks.length === 0) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <ErrorState title="Notes Unavailable" message={error} onRetry={loadMaterials} />
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={{ padding: spacing.md, gap: 12, flexGrow: 1 }}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={loadMaterials} />}
    >
      <View style={styles.shortcutRow}>
        <Pressable
          onPress={() => router.push('/J7' as Href)}
          style={[styles.shortcutBtn, { backgroundColor: dark ? colors.infoBg : '#EFF6FF', borderColor: dark ? colors.infoBorder : '#BFDBFE' }]}
        >
          <NotebookPen size={16} color={colors.primary} strokeWidth={2.2} />
          <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '800' }}>Personal Notes</Text>
        </Pressable>
        <Pressable
          onPress={() => router.push('/E7' as Href)}
          style={[styles.shortcutBtn, { backgroundColor: dark ? colors.slate100 : '#F5F3FF', borderColor: dark ? colors.border : '#DDD6FE' }]}
        >
          <Download size={16} color={colors.primary} strokeWidth={2.2} />
          <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '800' }}>Offline Packs</Text>
        </Pressable>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={styles.filterRow}>
        {[
          { key: 'all' as const, label: 'All' },
          { key: 'note' as const, label: 'Study Notes' },
          { key: 'revision' as const, label: 'Revision Capsules' },
          { key: 'audio' as const, label: `Audiobooks (${audiobooks.length})` },
        ].map((tab) => {
          const active = filter === tab.key;
          return (
            <Pressable
              key={tab.key}
              onPress={() => setFilter(tab.key)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? colors.primary : colors.surface,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}
            >
              <Text style={{ color: active ? colors.onPrimary : colors.text, fontSize: 11, fontWeight: '700' }}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {filteredMaterials.length === 0 && (!showAudio || audiobooks.length === 0) ? (
        <EmptyState
          title="No study notes available"
          description="Published study notes, PDFs, and audiobooks will appear here."
          actionLabel="Show All"
          onAction={() => setFilter('all')}
        />
      ) : (
        <>
          {filteredMaterials.map((item) => {
            const title =
              (language === 'ml' ? item.title_ml || item.title_en : item.title_en || item.title_ml) ??
              item.title ??
              item.slug;
            const isRevision = item.type === 'revision';
            const Icon = isRevision ? Sparkles : FileText;
            const accent = isRevision ? colors.saffron : colors.primary;
            const bgTint = isRevision
              ? dark
                ? colors.warningBg
                : '#FFF7ED'
              : dark
                ? colors.infoBg
                : colors.primarySoft;

            return (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                onPress={() => {
                  if (item.type === 'pyq_collection') {
                    router.push({ pathname: '/E5', params: { materialId: item.id } } as Href);
                  } else {
                    router.push({
                      pathname: `/study-materials/${item.id}`,
                      params: { type: item.type },
                    } as Href);
                  }
                }}
              >
                <Card style={styles.itemCard}>
                  <View style={[styles.iconBadge, { backgroundColor: bgTint }]}>
                    <Icon size={18} color={accent} strokeWidth={2.2} />
                  </View>
                  <View style={{ flex: 1, gap: 3 }}>
                    <Text style={{ color: accent, fontSize: 10, fontWeight: '800' }}>
                      {item.type.toUpperCase()}
                    </Text>
                    <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>{title}</Text>
                    {item.subject ? (
                      <Text style={{ color: colors.secondary, fontSize: 11 }}>
                        {language === 'ml' ? (item.subject.name_ml || item.subject.name_en) : item.subject.name_en}
                      </Text>
                    ) : null}
                  </View>
                  <ChevronRight size={16} color={colors.secondary} />
                </Card>
              </Pressable>
            );
          })}

          {showAudio && audiobooks.length > 0 ? (
            <>
              <View style={styles.sectionHeaderRow}>
                <SectionTitle style={{ marginTop: 6 }}>Audiobooks & Audio Revision</SectionTitle>
                <Pressable accessibilityRole="button" onPress={() => router.push('/classes/audiobooks' as Href)}>
                  <Text style={{ color: colors.primary, fontSize: 11, fontWeight: '800' }}>View All →</Text>
                </Pressable>
              </View>
              {audiobooks.map((book) => {
                const title =
                  (language === 'ml' ? book.title_ml || book.title_en : book.title_en || book.title_ml) ?? 'Audiobook';
                return (
                  <Pressable
                    key={book.id}
                    accessibilityRole="button"
                    accessibilityLabel={`Open audiobook ${title}`}
                    onPress={() => router.push(`/classes/audiobooks/${book.id}` as Href)}
                  >
                    <Card style={styles.itemCard}>
                      <View style={[styles.iconBadge, { backgroundColor: dark ? '#2E1065' : '#F5F3FF' }]}>
                        <Headphones size={18} color={colors.primary} strokeWidth={2.2} />
                      </View>
                      <View style={{ flex: 1, gap: 3 }}>
                        <Text style={{ color: colors.primary, fontSize: 10, fontWeight: '800' }}>AUDIOBOOK</Text>
                        <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>{title}</Text>
                        <Text style={{ color: colors.secondary, fontSize: 11 }}>
                          {book.chapters_count ?? 0} chapters
                          {book.total_duration_sec ? ` • ${Math.round(book.total_duration_sec / 60)} mins` : ''}
                        </Text>
                      </View>
                      <ChevronRight size={16} color={colors.secondary} />
                    </Card>
                  </Pressable>
                );
              })}
            </>
          ) : null}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  shortcutRow: {
    flexDirection: 'row',
    gap: 10,
  },
  shortcutBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
  },
  filterRow: {
    gap: 8,
    paddingVertical: 2,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  iconBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
