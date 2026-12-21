import { useRouter } from 'expo-router';
import { BookOpen, CheckCircle2, Headphones, Lock, Play, Search, Video } from 'lucide-react-native';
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
import { useAppTheme } from '../../theme';
import { mediaApiService, type VideoClassItem } from './services/mediaApiService';

function formatDuration(sec: number): string {
  const s = Math.max(0, sec);
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  if (hrs > 0) return `${hrs}h ${mins}m`;
  return `${Math.max(1, mins)} min`;
}

export function ClassesLibraryScreen() {
  const router = useRouter();
  const { colors, dark } = useAppTheme();

  const [classes, setClasses] = useState<VideoClassItem[]>([]);
  const [continueList, setContinueList] = useState<VideoClassItem[]>([]);
  const [search, setSearch] = useState('');
  const [classType, setClassType] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const [list, cw] = await Promise.all([
        mediaApiService.fetchClasses({ q: search, class_type: classType }),
        mediaApiService.fetchContinueWatching().catch(() => []),
      ]);
      setClasses(list);
      setContinueList(cw);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load classes.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [search, classType]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadData();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadData]);

  return (
    <AppShell title="Classes & Media" showBack>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void loadData(true)} />}
      >
        <View style={styles.quickNavRow}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/classes/audio')}
            style={[styles.quickNavCard, { backgroundColor: dark ? colors.surface : '#ECFDF5', borderColor: dark ? colors.border : '#A7F3D0' }]}
          >
            <Headphones size={18} color="#059669" />
            <Text style={[styles.quickNavLabel, { color: dark ? colors.text : '#065F46' }]}>Audio Lessons</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/classes/audiobooks')}
            style={[styles.quickNavCard, { backgroundColor: dark ? colors.surface : '#EEF4FF', borderColor: dark ? colors.border : '#BFDBFE' }]}
          >
            <BookOpen size={18} color="#1B439B" />
            <Text style={[styles.quickNavLabel, { color: dark ? colors.text : '#1E3A8A' }]}>Audio Books</Text>
          </Pressable>
        </View>

        <View style={[styles.searchBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Search size={16} color={colors.secondary} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search classes, subjects, instructors..."
            placeholderTextColor={colors.secondary}
            style={[styles.searchInput, { color: colors.text }]}
          />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          {[
            { key: '', label: 'All Classes' },
            { key: 'recorded_class', label: 'Recorded Classes' },
            { key: 'video_lesson', label: 'Video Lessons' },
            { key: 'live_recording', label: 'Live Recordings' },
          ].map((tab) => {
            const active = classType === tab.key;
            return (
              <Pressable
                key={tab.key || 'all'}
                accessibilityRole="button"
                onPress={() => setClassType(tab.key)}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: active ? colors.primary : colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text style={{ color: active ? '#FFFFFF' : colors.text, fontSize: 12, fontWeight: '700' }}>
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {continueList.length > 0 ? (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Continue Watching</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cwRow}>
              {continueList.map((item) => {
                const pct =
                  item.progress && item.progress.duration_sec > 0
                    ? Math.min(100, Math.round((item.progress.position_sec / item.progress.duration_sec) * 100))
                    : 0;
                return (
                  <Pressable
                    key={item.id}
                    accessibilityRole="button"
                    onPress={() => router.push(`/classes/${item.id}`)}
                    style={[styles.cwCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
                  >
                    {item.thumbnail_url ? (
                      <Image source={{ uri: item.thumbnail_url }} style={styles.cwThumb} resizeMode="cover" />
                    ) : (
                      <View style={[styles.cwThumb, styles.thumbFallback]}>
                        <Video size={24} color="#FFFFFF" />
                      </View>
                    )}
                    <View style={styles.cwBody}>
                      <Text numberOfLines={2} style={[styles.cardTitle, { color: colors.text }]}>
                        {item.title_en}
                      </Text>
                      <Text style={[styles.metaText, { color: colors.secondary }]}>
                        {pct}% watched · {formatDuration(item.duration_sec)}
                      </Text>
                      <View style={styles.progressBarBg}>
                        <View style={[styles.progressBarFill, { width: `${pct}%` }]} />
                      </View>
                    </View>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        ) : null}

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>All Video & Recorded Classes</Text>

          {loading ? (
            <ActivityIndicator style={{ marginVertical: 24 }} color={colors.primary} />
          ) : error ? (
            <View style={[styles.emptyCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={{ color: '#DC2626', fontWeight: '700', marginBottom: 8 }}>{error}</Text>
              <Pressable onPress={() => void loadData()} style={[styles.retryBtn, { backgroundColor: colors.primary }]}>
                <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>Retry</Text>
              </Pressable>
            </View>
          ) : classes.length === 0 ? (
            <View style={[styles.emptyCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={{ color: colors.secondary, fontWeight: '600' }}>No classes matched your filters.</Text>
            </View>
          ) : (
            classes.map((item) => {
              const pct =
                item.progress && item.progress.duration_sec > 0
                  ? Math.min(100, Math.round((item.progress.position_sec / item.progress.duration_sec) * 100))
                  : 0;
              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  onPress={() => router.push(`/classes/${item.id}`)}
                  style={[styles.classCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
                >
                  <View style={styles.thumbWrap}>
                    {item.thumbnail_url ? (
                      <Image source={{ uri: item.thumbnail_url }} style={styles.cardThumb} resizeMode="cover" />
                    ) : (
                      <View style={[styles.cardThumb, styles.thumbFallback]}>
                        <Video size={26} color="#FFFFFF" />
                      </View>
                    )}
                    <View style={styles.durationBadge}>
                      <Text style={styles.durationBadgeText}>{formatDuration(item.duration_sec)}</Text>
                    </View>
                  </View>

                  <View style={styles.cardBody}>
                    <View style={styles.badgeRow}>
                      <View style={styles.subjectPill}>
                        <Text style={styles.subjectPillText}>
                          {item.subject?.name_en ?? item.examination?.name_en ?? 'General PSC'}
                        </Text>
                      </View>
                      {item.locked ? (
                        <View style={styles.proPill}>
                          <Lock size={10} color="#B45309" />
                          <Text style={styles.proPillText}>PRO</Text>
                        </View>
                      ) : item.progress?.completed ? (
                        <View style={styles.donePill}>
                          <CheckCircle2 size={12} color="#059669" />
                          <Text style={styles.donePillText}>Completed</Text>
                        </View>
                      ) : (
                        <View style={styles.playPill}>
                          <Play size={10} color="#1B439B" />
                          <Text style={styles.playPillText}>Watch</Text>
                        </View>
                      )}
                    </View>

                    <Text numberOfLines={2} style={[styles.cardTitle, { color: colors.text }]}>
                      {item.title_en}
                    </Text>
                    {item.title_ml ? (
                      <Text numberOfLines={1} style={[styles.metaText, { color: colors.secondary }]}>
                        {item.title_ml}
                      </Text>
                    ) : null}
                    <Text style={[styles.metaText, { color: colors.secondary }]}>
                      {item.instructor_name ?? 'AKHILAM Faculty'} {item.resolution ? `· ${item.resolution}` : ''}
                    </Text>

                    {pct > 0 ? (
                      <View style={styles.progressBarBg}>
                        <View style={[styles.progressBarFill, { width: `${pct}%` }]} />
                      </View>
                    ) : null}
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
  content: { padding: 16, gap: 16, paddingBottom: 32 },
  quickNavRow: { flexDirection: 'row', gap: 10 },
  quickNavCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  quickNavLabel: { fontSize: 13, fontWeight: '800' },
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
  cwRow: { gap: 12 },
  cwCard: { width: 220, borderRadius: 14, borderWidth: 1, overflow: 'hidden' },
  cwThumb: { width: '100%', height: 110 },
  cwBody: { padding: 10, gap: 6 },
  classCard: { borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
  thumbWrap: { position: 'relative' },
  cardThumb: { width: '100%', height: 170 },
  thumbFallback: { backgroundColor: '#1E293B', alignItems: 'center', justifyContent: 'center' },
  durationBadge: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    backgroundColor: 'rgba(15,23,42,0.85)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  durationBadgeText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  cardBody: { padding: 14, gap: 6 },
  badgeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  subjectPill: { backgroundColor: '#EEF4FF', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  subjectPillText: { color: '#1B439B', fontSize: 11, fontWeight: '700' },
  proPill: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#FEF3C7', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  proPillText: { color: '#B45309', fontSize: 11, fontWeight: '800' },
  donePill: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#ECFDF5', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  donePillText: { color: '#059669', fontSize: 11, fontWeight: '700' },
  playPill: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#E0E7FF', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  playPillText: { color: '#1B439B', fontSize: 11, fontWeight: '700' },
  cardTitle: { fontSize: 14.5, fontWeight: '800', lineHeight: 20 },
  metaText: { fontSize: 12 },
  progressBarBg: { height: 4, backgroundColor: '#E2E8F0', borderRadius: 2, overflow: 'hidden', marginTop: 4 },
  progressBarFill: { height: '100%', backgroundColor: '#1B439B' },
  emptyCard: { padding: 24, borderRadius: 14, borderWidth: 1, alignItems: 'center' },
  retryBtn: { paddingHorizontal: 18, paddingVertical: 8, borderRadius: 8 },
});
