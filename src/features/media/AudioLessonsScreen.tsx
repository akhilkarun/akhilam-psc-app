import { Headphones, Lock, Pause, Play, Search } from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { AppShell } from '../../layouts/AppShell';
import { useAudioPlayerStore, type QueueAudioTrack } from '../../stores/audioPlayerStore';
import { useAppTheme } from '../../theme';
import { mediaApiService, type AudioLessonItem } from './services/mediaApiService';

function formatDuration(sec: number): string {
  const s = Math.max(0, sec);
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${rem.toString().padStart(2, '0')}`;
}

export function AudioLessonsScreen() {
  const { colors } = useAppTheme();
  const { currentTrack, isPlaying, loadAndPlay, togglePlayPause } = useAudioPlayerStore();

  const [lessons, setLessons] = useState<AudioLessonItem[]>([]);
  const [recent, setRecent] = useState<AudioLessonItem[]>([]);
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const [list, rec] = await Promise.all([
        mediaApiService.fetchAudioLessons({ q: search, lesson_category: category }),
        mediaApiService.fetchRecentlyPlayedAudio().catch(() => []),
      ]);
      setLessons(list);
      setRecent(rec);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load audio lessons.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [search, category]);

  useEffect(() => {
    const t = setTimeout(() => void loadData(), 200);
    return () => clearTimeout(t);
  }, [loadData]);

  const toQueueItem = (item: AudioLessonItem): QueueAudioTrack | null => {
    if (!item.stream_url) return null;
    return {
      id: item.id,
      title_en: item.title_en,
      title_ml: item.title_ml,
      subtitle: item.subject?.name_en ?? item.instructor_name ?? 'Audio Lesson',
      stream_url: item.stream_url,
      cover_url: item.cover_url,
      duration_sec: item.duration_sec,
      initial_position_sec: item.progress?.position_sec ?? 0,
      playback_rate: item.progress?.playback_rate ?? 1,
    };
  };

  const handlePlay = (item: AudioLessonItem, list: AudioLessonItem[]) => {
    if (currentTrack?.id === item.id) {
      togglePlayPause();
      return;
    }
    const queue = list.map(toQueueItem).filter((q): q is QueueAudioTrack => q !== null);
    const idx = queue.findIndex((q) => q.id === item.id);
    const target = queue[idx];
    if (target) {
      void loadAndPlay(target, queue, idx);
    }
  };

  return (
    <AppShell title="Audio Lessons" showBack>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void loadData(true)} />}
      >
        <View style={[styles.searchBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Search size={16} color={colors.secondary} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search audio lessons, revision capsules..."
            placeholderTextColor={colors.secondary}
            style={[styles.searchInput, { color: colors.text }]}
          />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          {[
            { key: '', label: 'All Audio' },
            { key: 'revision_audio', label: 'Revision Audio' },
            { key: 'audio_lesson', label: 'Audio Lessons' },
            { key: 'subject_audio', label: 'Subject-wise' },
            { key: 'chapter_audio', label: 'Chapter-wise' },
          ].map((tab) => {
            const active = category === tab.key;
            return (
              <Pressable
                key={tab.key || 'all'}
                onPress={() => setCategory(tab.key)}
                style={[
                  styles.filterChip,
                  { backgroundColor: active ? colors.primary : colors.surface, borderColor: active ? colors.primary : colors.border },
                ]}
              >
                <Text style={{ color: active ? '#FFFFFF' : colors.text, fontSize: 12, fontWeight: '700' }}>{tab.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {recent.length > 0 ? (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Recently Played</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
              {recent.map((item) => (
                <Pressable
                  key={item.id}
                  onPress={() => handlePlay(item, recent)}
                  style={[styles.recentCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
                >
                  <Headphones size={18} color={colors.primary} />
                  <Text numberOfLines={2} style={[styles.recentTitle, { color: colors.text }]}>
                    {item.title_en}
                  </Text>
                  <Text style={{ color: colors.secondary, fontSize: 11 }}>
                    {formatDuration(item.progress?.position_sec ?? 0)} / {formatDuration(item.duration_sec)}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        ) : null}

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Audio Library</Text>
          {loading ? (
            <ActivityIndicator style={{ marginVertical: 24 }} color={colors.primary} />
          ) : error ? (
            <View style={[styles.emptyCard, { backgroundColor: colors.surface, borderColor: colors.border, gap: 10 }]}>
              <Text style={{ color: '#DC2626', fontWeight: '700', textAlign: 'center' }}>{error}</Text>
              <Pressable onPress={() => void loadData()} style={{ backgroundColor: colors.primary, paddingHorizontal: 18, paddingVertical: 8, borderRadius: 8 }}>
                <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>Retry</Text>
              </Pressable>
            </View>
          ) : lessons.length === 0 ? (
            <View style={[styles.emptyCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={{ color: colors.secondary }}>No audio lessons found.</Text>
            </View>
          ) : (
            lessons.map((item) => {
              const active = currentTrack?.id === item.id;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => (!item.locked ? handlePlay(item, lessons) : undefined)}
                  style={[
                    styles.trackCard,
                    {
                      backgroundColor: colors.surface,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}
                >
                  {item.cover_url ? (
                    <Image source={{ uri: item.cover_url }} style={styles.cover} />
                  ) : (
                    <View style={[styles.cover, styles.coverFallback]}>
                      <Headphones size={20} color="#FFFFFF" />
                    </View>
                  )}

                  <View style={{ flex: 1, gap: 3 }}>
                    <Text numberOfLines={2} style={[styles.trackTitle, { color: colors.text }]}>
                      {item.title_en}
                    </Text>
                    <Text numberOfLines={1} style={{ color: colors.secondary, fontSize: 11.5 }}>
                      {item.subject?.name_en ?? 'General'} · {formatDuration(item.duration_sec)}
                      {item.bitrate_kbps ? ` · ${item.bitrate_kbps} kbps` : ''}
                    </Text>
                  </View>

                  <View style={[styles.playCircle, { backgroundColor: item.locked ? '#FEF3C7' : colors.primary }]}>
                    {item.locked ? (
                      <Lock size={16} color="#B45309" />
                    ) : active && isPlaying ? (
                      <Pause size={16} color="#FFFFFF" />
                    ) : (
                      <Play size={16} color="#FFFFFF" />
                    )}
                  </View>
                </Pressable>
              );
            })
          )}
        </View>
      </ScrollView>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 14, paddingBottom: 32 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
  },
  searchInput: { flex: 1, fontSize: 13.5 },
  filterRow: { gap: 8 },
  filterChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  section: { gap: 10 },
  sectionTitle: { fontSize: 15, fontWeight: '800' },
  recentCard: { width: 170, padding: 12, borderRadius: 12, borderWidth: 1, gap: 6 },
  recentTitle: { fontSize: 12.5, fontWeight: '700' },
  trackCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  cover: { width: 52, height: 52, borderRadius: 10 },
  coverFallback: { backgroundColor: '#0D9488', alignItems: 'center', justifyContent: 'center' },
  trackTitle: { fontSize: 13.5, fontWeight: '800' },
  playCircle: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  emptyCard: { padding: 24, borderRadius: 14, borderWidth: 1, alignItems: 'center' },
});
