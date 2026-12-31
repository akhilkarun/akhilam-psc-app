import { useLocalSearchParams } from 'expo-router';
import { BookOpen, CheckCircle2, Lock, Pause, Play } from 'lucide-react-native';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppShell } from '../../layouts/AppShell';
import { useAudioPlayerStore, type QueueAudioTrack } from '../../stores/audioPlayerStore';
import { useAppTheme } from '../../theme';
import { mediaApiService, type AudiobookDetail, type AudiobookTrack } from './services/mediaApiService';

function formatTime(sec: number): string {
  const s = Math.max(0, sec);
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${rem.toString().padStart(2, '0')}`;
}

export function AudiobookDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useAppTheme();
  const { currentTrack, isPlaying, error: playerError, loadAndPlay, togglePlayPause } = useAudioPlayerStore();

  const [book, setBook] = useState<AudiobookDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDetail = useCallback(async () => {
    if (!id) {
      setLoading(false);
      setError('Invalid audiobook ID.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await mediaApiService.fetchAudiobookDetail(id);
      setBook(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load audiobook details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  const flatQueue = useMemo<QueueAudioTrack[]>(() => {
    if (!book) return [];
    const list: QueueAudioTrack[] = [];
    for (const ch of book.chapters) {
      for (const tr of ch.tracks) {
        if (!tr.locked && tr.stream_url) {
          list.push({
            id: tr.id,
            title_en: `${ch.title_en} · ${tr.title_en}`,
            title_ml: tr.title_ml,
            subtitle: book.title_en,
            stream_url: tr.stream_url,
            cover_url: book.cover_url,
            duration_sec: tr.duration_sec,
            initial_position_sec: tr.progress?.position_sec ?? 0,
            playback_rate: tr.progress?.playback_rate ?? 1,
          });
        }
      }
    }
    return list;
  }, [book]);

  const playTrack = (tr: AudiobookTrack) => {
    if (tr.locked || !tr.stream_url) return;
    if (currentTrack?.id === tr.id) {
      togglePlayPause();
      return;
    }
    const idx = flatQueue.findIndex((q) => q.id === tr.id);
    const item = flatQueue[idx];
    if (item) {
      void loadAndPlay(item, flatQueue, idx);
    }
  };

  const handleResume = () => {
    if (flatQueue.length === 0) return;
    const resumeIdx = book?.resume_track_id
      ? Math.max(0, flatQueue.findIndex((q) => q.id === book.resume_track_id))
      : 0;
    const target = flatQueue[resumeIdx];
    if (target) {
      void loadAndPlay(target, flatQueue, resumeIdx);
    }
  };

  return (
    <AppShell title={book?.title_en ?? 'Audio Book'} showBack>
      <ScrollView contentContainerStyle={styles.content}>
        {loading ? (
          <ActivityIndicator style={{ marginVertical: 28 }} color={colors.primary} />
        ) : error || !book ? (
          <View style={[styles.chapterCard, { backgroundColor: colors.surface, borderColor: colors.border, alignItems: 'center', gap: 10, padding: 20 }]}>
            <Text style={{ color: '#DC2626', fontWeight: '700', textAlign: 'center' }}>{error ?? 'Audiobook not found.'}</Text>
            <Pressable onPress={() => void loadDetail()} style={{ backgroundColor: colors.primary, paddingHorizontal: 18, paddingVertical: 8, borderRadius: 8 }}>
              <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>Retry</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <View style={[styles.hero, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              {book.cover_url ? (
                <Image source={{ uri: book.cover_url }} style={styles.cover} />
              ) : (
                <View style={[styles.cover, styles.coverFallback]}>
                  <BookOpen size={28} color="#FFFFFF" />
                </View>
              )}
              <View style={{ flex: 1, gap: 6 }}>
                <Text style={[styles.title, { color: colors.text }]}>{book.title_en}</Text>
                {book.title_ml ? (
                  <Text style={{ color: colors.secondary, fontSize: 12.5 }}>{book.title_ml}</Text>
                ) : null}
                <Text style={{ color: colors.secondary, fontSize: 12 }}>
                  {book.narrator ?? 'AKHILAM PSC'} · {book.completed_chapters}/{book.total_chapters} chapters ({book.overall_progress_pct}%)
                </Text>
                {flatQueue.length > 0 ? (
                  <Pressable onPress={handleResume} style={[styles.resumeBtn, { backgroundColor: colors.primary }]}>
                    <Play size={14} color="#FFFFFF" />
                    <Text style={styles.resumeText}>
                      {book.resume_track_id ? 'Resume Listening' : 'Start Audiobook'}
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            </View>

            {book.description_en ? (
              <Text style={{ color: colors.text, fontSize: 13.5, lineHeight: 20 }}>{book.description_en}</Text>
            ) : null}

            {playerError ? (
              <View style={[styles.errorBanner, { borderColor: '#FCA5A5', backgroundColor: '#FEF2F2' }]}>
                <Text style={{ color: '#B91C1C', fontSize: 12, fontWeight: '700' }}>{playerError}</Text>
              </View>
            ) : null}

            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Chapters</Text>
              {book.chapters.length === 0 ? (
                <View style={[styles.chapterCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <Text style={{ color: colors.secondary, fontSize: 12.5 }}>
                    No chapters published for this audiobook yet.
                  </Text>
                </View>
              ) : (
                book.chapters.map((ch) => (
                  <View key={ch.id} style={[styles.chapterCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <View style={styles.chapterHeader}>
                      <Text style={[styles.chapterTitle, { color: colors.text }]}>
                        Ch {ch.chapter_no}: {ch.title_en}
                      </Text>
                      {ch.completed ? <CheckCircle2 size={16} color="#059669" /> : null}
                    </View>

                    {ch.tracks.length === 0 ? (
                      <Text style={{ color: colors.secondary, fontSize: 12, paddingTop: 4 }}>
                        No playable audio tracks published for this chapter yet.
                      </Text>
                    ) : (
                      ch.tracks.map((tr) => {
                        const active = currentTrack?.id === tr.id;
                        const unavailable = !tr.locked && !tr.stream_url;
                        return (
                          <Pressable
                            key={tr.id}
                            disabled={unavailable}
                            accessibilityRole="button"
                            accessibilityState={{ disabled: unavailable }}
                            onPress={() => playTrack(tr)}
                            style={[styles.trackRow, { borderColor: colors.border, opacity: unavailable ? 0.55 : 1 }]}
                          >
                            <View style={{ flex: 1, gap: 2 }}>
                              <Text style={{ color: colors.text, fontWeight: '700', fontSize: 13 }}>{tr.title_en}</Text>
                              <Text style={{ color: colors.secondary, fontSize: 11.5 }}>
                                {formatTime(tr.duration_sec)}
                                {unavailable ? ' · Audio unavailable' : ''}
                                {tr.progress?.position_sec ? ` · Resumed at ${formatTime(tr.progress.position_sec)}` : ''}
                              </Text>
                            </View>
                            {tr.locked ? (
                              <Lock size={16} color="#B45309" />
                            ) : unavailable ? (
                              <Text style={{ color: colors.secondary, fontSize: 10.5, fontWeight: '700' }}>N/A</Text>
                            ) : active && isPlaying ? (
                              <Pause size={18} color={colors.primary} />
                            ) : (
                              <Play size={18} color={colors.primary} />
                            )}
                          </Pressable>
                        );
                      })
                    )}
                  </View>
                ))
              )}
            </View>
          </>
        )}
      </ScrollView>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 14, paddingBottom: 32 },
  hero: { flexDirection: 'row', gap: 14, padding: 14, borderRadius: 14, borderWidth: 1 },
  cover: { width: 84, height: 108, borderRadius: 10 },
  coverFallback: { backgroundColor: '#1B439B', alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 16, fontWeight: '800' },
  resumeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  resumeText: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '700' },
  section: { gap: 10 },
  sectionTitle: { fontSize: 15, fontWeight: '800' },
  chapterCard: { borderRadius: 14, borderWidth: 1, padding: 12, gap: 8 },
  chapterHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  chapterTitle: { fontSize: 13.5, fontWeight: '800', flex: 1 },
  trackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    gap: 10,
  },
  errorBanner: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
});
