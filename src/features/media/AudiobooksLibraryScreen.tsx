import { useRouter } from 'expo-router';
import { BookOpen, Lock } from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppShell } from '../../layouts/AppShell';
import { useAppTheme } from '../../theme';
import { mediaApiService, type AudiobookItem } from './services/mediaApiService';

function formatDuration(sec: number): string {
  const mins = Math.max(1, Math.round(sec / 60));
  return `${mins} min`;
}

export function AudiobooksLibraryScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();

  const [books, setBooks] = useState<AudiobookItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadBooks = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const data = await mediaApiService.fetchAudiobooks();
      setBooks(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load audiobooks.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadBooks();
  }, [loadBooks]);

  return (
    <AppShell title="Audio Books" showBack>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void loadBooks(true)} />}
      >
        {loading ? (
          <ActivityIndicator style={{ marginVertical: 28 }} color={colors.primary} />
        ) : error ? (
          <View style={[styles.emptyCard, { backgroundColor: colors.surface, borderColor: colors.border, gap: 10 }]}>
            <Text style={{ color: '#DC2626', fontWeight: '700', textAlign: 'center' }}>{error}</Text>
            <Pressable onPress={() => void loadBooks()} style={{ backgroundColor: colors.primary, paddingHorizontal: 18, paddingVertical: 8, borderRadius: 8 }}>
              <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>Retry</Text>
            </Pressable>
          </View>
        ) : books.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={{ color: colors.secondary }}>No audiobooks published yet.</Text>
          </View>
        ) : (
          books.map((book) => (
            <Pressable
              key={book.id}
              onPress={() => router.push(`/classes/audiobooks/${book.id}`)}
              style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              {book.cover_url ? (
                <Image source={{ uri: book.cover_url }} style={styles.cover} />
              ) : (
                <View style={[styles.cover, styles.coverFallback]}>
                  <BookOpen size={24} color="#FFFFFF" />
                </View>
              )}

              <View style={styles.body}>
                <View style={styles.topRow}>
                  <Text style={styles.subjectTag}>{book.subject?.name_en ?? 'General PSC'}</Text>
                  {book.is_premium ? (
                    <View style={styles.proTag}>
                      <Lock size={10} color="#B45309" />
                      <Text style={styles.proText}>PRO</Text>
                    </View>
                  ) : null}
                </View>
                <Text numberOfLines={2} style={[styles.title, { color: colors.text }]}>
                  {book.title_en}
                </Text>
                {book.title_ml ? (
                  <Text numberOfLines={1} style={{ color: colors.secondary, fontSize: 12 }}>
                    {book.title_ml}
                  </Text>
                ) : null}
                <Text style={{ color: colors.secondary, fontSize: 11.5 }}>
                  {book.narrator ?? 'AKHILAM PSC'} · {book.chapters_count ?? 0} chapters · {formatDuration(book.total_duration_sec)}
                </Text>
              </View>
            </Pressable>
          ))
        )}
      </ScrollView>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 12, paddingBottom: 32 },
  card: { flexDirection: 'row', gap: 12, padding: 12, borderRadius: 14, borderWidth: 1 },
  cover: { width: 76, height: 96, borderRadius: 10 },
  coverFallback: { backgroundColor: '#1B439B', alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, gap: 4, justifyContent: 'center' },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  subjectTag: { color: '#1B439B', fontSize: 11, fontWeight: '800' },
  proTag: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#FEF3C7', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  proText: { color: '#B45309', fontSize: 10, fontWeight: '800' },
  title: { fontSize: 14.5, fontWeight: '800' },
  emptyCard: { padding: 24, borderRadius: 14, borderWidth: 1, alignItems: 'center' },
});
