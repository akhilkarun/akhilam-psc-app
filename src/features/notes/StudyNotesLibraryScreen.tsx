import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { Card, SectionTitle } from '../../components/ui/AppPrimitives';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { type StudyMaterialItem, studyMaterialsApiService } from '../pyq/services/studyMaterialsApiService';
import { audiobookApiService, type AudiobookItem } from './services/audiobookApiService';

export function StudyNotesLibraryScreen() {
  const router = useRouter();
  const { colors, spacing } = useAppTheme();
  const { language } = useTranslation();
  const [materials, setMaterials] = useState<StudyMaterialItem[]>([]);
  const [audiobooks, setAudiobooks] = useState<AudiobookItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadMaterials = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [mats, audio] = await Promise.all([
        studyMaterialsApiService.fetchMaterials(),
        audiobookApiService.fetchAudiobooks().catch(() => [] as AudiobookItem[]),
      ]);
      setMaterials(mats);
      setAudiobooks(audio);
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load study materials.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMaterials().catch(() => undefined);
  }, [loadMaterials]);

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
      contentContainerStyle={{ padding: spacing.md, gap: 10, flexGrow: 1 }}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={loadMaterials} />}
    >
      {materials.length === 0 && audiobooks.length === 0 ? (
        <EmptyState
          title="No study notes available"
          description="Published study notes, PDFs, and audiobooks will appear here."
          actionLabel="Refresh"
          onAction={loadMaterials}
        />
      ) : (
        <>
          {materials.map((item) => {
            const title =
              (language === 'ml' ? item.title_ml || item.title_en : item.title_en || item.title_ml) ??
              item.title ??
              item.slug;
            return (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                onPress={() => router.push({ pathname: '/E5', params: { materialId: item.id } } as Href)}
              >
                <Card style={{ gap: 4 }}>
                  <Text style={{ color: colors.primary, fontSize: 10, fontWeight: '800' }}>
                    {item.type.toUpperCase()}
                  </Text>
                  <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>{title}</Text>
                  {item.subject ? (
                    <Text style={{ color: colors.secondary, fontSize: 11 }}>
                      {language === 'ml' ? (item.subject.name_ml || item.subject.name_en) : item.subject.name_en}
                    </Text>
                  ) : null}
                </Card>
              </Pressable>
            );
          })}

          {audiobooks.length > 0 ? (
            <>
              <SectionTitle style={{ marginTop: 8 }}>Audiobooks & Revisions</SectionTitle>
              {audiobooks.map((book) => {
                const title = (language === 'ml' ? book.title_ml || book.title_en : book.title_en || book.title_ml) ?? 'Audiobook';
                return (
                  <Card key={book.id} style={{ gap: 4 }}>
                    <Text style={{ color: colors.saffron, fontSize: 10, fontWeight: '800' }}>AUDIOBOOK</Text>
                    <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>{title}</Text>
                    <Text style={{ color: colors.secondary, fontSize: 11 }}>
                      {book.tracks_count ?? 0} chapters
                      {book.total_duration_sec ? ` • ${Math.round(book.total_duration_sec / 60)} mins` : ''}
                    </Text>
                  </Card>
                );
              })}
            </>
          ) : null}
        </>
      )}
    </ScrollView>
  );
}
