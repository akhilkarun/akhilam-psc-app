import { useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import {
  CheckCircle2,
  Headphones,
  Lock,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  SkipBack,
  SkipForward,
  Volume2,
} from 'lucide-react-native';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  type LayoutChangeEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { GlassScreen, ProgressBar } from '../../components/glass';
import { AppShell } from '../../layouts/AppShell';
import { useAudioPlayerStore, type QueueAudioTrack } from '../../stores/audioPlayerStore';
import { useAppTheme } from '../../theme';
import { mediaApiService, type AudiobookDetail, type AudiobookTrack } from './services/mediaApiService';

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5, 2] as const;

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${rem.toString().padStart(2, '0')}`;
}

export function AudiobookDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { dark, colors, gradients, interaction, radius, shadows } = useAppTheme();
  const {
    currentTrack,
    isPlaying,
    isLoading,
    positionSec,
    durationSec,
    playbackRate,
    error: playerError,
    queueIndex,
    queue,
    loadAndPlay,
    togglePlayPause,
    seekTo,
    skipBy,
    setPlaybackRate,
    playNext,
    playPrevious,
  } = useAudioPlayerStore();

  const [book, setBook] = useState<AudiobookDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [coverFailed, setCoverFailed] = useState(false);
  const [scrubWidth, setScrubWidth] = useState(0);

  const loadDetail = useCallback(async () => {
    if (!id) {
      setLoading(false);
      setError('Invalid audiobook ID.');
      return;
    }
    setLoading(true);
    setError(null);
    setCoverFailed(false);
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

  const isBookActive = useMemo(() => {
    if (!currentTrack) return false;
    return flatQueue.some((q) => q.id === currentTrack.id);
  }, [currentTrack, flatQueue]);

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

  const handleStart = () => {
    if (flatQueue.length === 0) return;
    const resumeIdx = book?.resume_track_id
      ? Math.max(0, flatQueue.findIndex((q) => q.id === book.resume_track_id))
      : 0;
    const target = flatQueue[resumeIdx];
    if (target) {
      void loadAndPlay(target, flatQueue, resumeIdx);
    }
  };

  const activeDuration = Math.max(1, durationSec || currentTrack?.duration_sec || 1);
  const progressPct = isBookActive ? Math.min(100, Math.max(0, (positionSec / activeDuration) * 100)) : 0;
  const hasPrev = isBookActive && queueIndex > 0;
  const hasNext = isBookActive && queueIndex < queue.length - 1;
  const showCoverImage = Boolean(book?.cover_url) && !coverFailed;

  const handleScrubLayout = (event: LayoutChangeEvent) => {
    setScrubWidth(event.nativeEvent.layout.width);
  };

  const handleScrubPress = (locationX: number) => {
    if (scrubWidth <= 0 || !isBookActive) return;
    const ratio = Math.min(1, Math.max(0, locationX / scrubWidth));
    seekTo(Math.round(ratio * activeDuration));
  };

  return (
    <AppShell title={book?.title_en ?? 'Audio Book'} showBack hideMiniPlayer={isBookActive}>
      <GlassScreen>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          {loading ? (
            <View style={styles.centerState}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={{ color: colors.inkSecondary, fontSize: 13, fontWeight: '600' }}>
                Loading audiobook...
              </Text>
            </View>
          ) : error || !book ? (
            <View
              style={[
                styles.glassCard,
                shadows.glass,
                {
                  backgroundColor: colors.glassFillStrong,
                  borderColor: colors.glassBorderSubtle,
                  borderTopColor: colors.glassHighlight,
                  alignItems: 'center',
                  gap: 12,
                  padding: 24,
                },
              ]}
            >
              <View style={[styles.fallbackIconCircle, { backgroundColor: colors.dangerBg }]}>
                <Headphones size={26} color={colors.crimson} strokeWidth={2} />
              </View>
              <Text style={{ color: colors.crimson, fontWeight: '700', fontSize: 14, textAlign: 'center' }}>
                {error ?? 'Audiobook not found.'}
              </Text>
              <Pressable
                onPress={() => void loadDetail()}
                style={({ pressed }) => [
                  {
                    borderRadius: radius.button,
                    overflow: 'hidden',
                    transform: [{ scale: pressed ? interaction.pressScale : 1 }],
                  },
                ]}
              >
                <LinearGradient
                  colors={gradients.primaryButton}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.retryBtn}
                >
                  <Text style={styles.retryText}>Retry</Text>
                </LinearGradient>
              </Pressable>
            </View>
          ) : (
            <>
              {/* Unified Liquid Glass 2026 Hero & Player Card */}
              <LinearGradient
                colors={
                  dark
                    ? ['rgba(49,46,129,0.48)', 'rgba(18,21,30,0.92)']
                    : ['rgba(245,247,255,0.96)', 'rgba(255,255,255,0.92)']
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[
                  styles.unifiedCard,
                  shadows.glass,
                  {
                    borderColor: isBookActive
                      ? dark
                        ? 'rgba(129,140,248,0.34)'
                        : 'rgba(99,102,241,0.22)'
                      : colors.glassBorderSubtle,
                    borderTopColor: dark ? 'rgba(255,255,255,0.18)' : '#FFFFFF',
                  },
                ]}
              >
                {/* Book Header Row */}
                <View style={styles.heroRow}>
                  {showCoverImage ? (
                    <View
                      style={[
                        styles.coverFrame,
                        {
                          backgroundColor: dark ? 'rgba(255,255,255,0.06)' : '#EEF2FF',
                          borderColor: colors.glassBorderSubtle,
                        },
                      ]}
                    >
                      <Image
                        source={{ uri: book.cover_url! }}
                        resizeMode="cover"
                        onError={() => setCoverFailed(true)}
                        style={styles.coverImg}
                      />
                    </View>
                  ) : (
                    <LinearGradient
                      colors={gradients.primaryButton}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={[styles.coverFrame, styles.coverFallback]}
                    >
                      <Headphones size={30} color="#FFFFFF" strokeWidth={1.9} />
                    </LinearGradient>
                  )}

                  <View style={styles.heroInfo}>
                    <View style={styles.statusRow}>
                      <View
                        style={[
                          styles.statusPill,
                          {
                            backgroundColor: isBookActive
                              ? dark
                                ? 'rgba(6,182,212,0.20)'
                                : 'rgba(14,116,144,0.12)'
                              : dark
                                ? 'rgba(99,102,241,0.20)'
                                : 'rgba(79,70,229,0.10)',
                          },
                        ]}
                      >
                        {isBookActive ? (
                          <Volume2 size={12} color={colors.cobalt} strokeWidth={2.2} />
                        ) : (
                          <Headphones size={12} color={colors.accentText} strokeWidth={2.2} />
                        )}
                        <Text
                          style={{
                            color: isBookActive ? colors.cobalt : colors.accentText,
                            fontSize: 10,
                            fontWeight: '800',
                            letterSpacing: 0.4,
                          }}
                        >
                          {isBookActive
                            ? isLoading
                              ? 'BUFFERING'
                              : isPlaying
                                ? 'NOW PLAYING'
                                : 'PAUSED'
                            : 'AUDIOBOOK'}
                        </Text>
                      </View>
                      {isBookActive ? (
                        <Text style={[styles.tabular, { color: colors.inkSecondary, fontSize: 11, fontWeight: '700' }]}>
                          {queueIndex + 1} / {queue.length}
                        </Text>
                      ) : null}
                    </View>

                    <Text numberOfLines={2} style={[styles.title, { color: colors.ink }]}>
                      {book.title_en}
                    </Text>
                    {book.title_ml ? (
                      <Text numberOfLines={2} style={[styles.titleMl, { color: colors.inkSecondary }]}>
                        {book.title_ml}
                      </Text>
                    ) : null}
                    <Text style={[styles.narratorText, { color: colors.inkSecondary }]}>
                      {book.narrator ?? 'AKHILAM PSC'} · {book.completed_chapters}/{book.total_chapters} ch
                    </Text>
                  </View>
                </View>

                {/* Active Player Controls OR Start CTA (never both!) */}
                {isBookActive && currentTrack ? (
                  <View style={styles.playerSection}>
                    <View
                      style={[
                        styles.divider,
                        { backgroundColor: dark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.07)' },
                      ]}
                    />

                    {/* Scrub Bar */}
                    <View style={{ gap: 4 }}>
                      <Pressable
                        accessibilityRole="adjustable"
                        accessibilityLabel="Seek playback position"
                        onLayout={handleScrubLayout}
                        onPress={(e) => handleScrubPress(e.nativeEvent.locationX)}
                        style={styles.scrubTouchArea}
                      >
                        <View
                          style={[
                            styles.scrubTrack,
                            {
                              backgroundColor: dark
                                ? 'rgba(255,255,255,0.14)'
                                : 'rgba(15,23,42,0.10)',
                            },
                          ]}
                        >
                          <LinearGradient
                            colors={gradients.accent}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={[styles.scrubFill, { width: `${progressPct}%` }]}
                          />
                          <View
                            style={[
                              styles.scrubThumb,
                              {
                                left: `${progressPct}%`,
                                backgroundColor: colors.primary,
                                borderColor: '#FFFFFF',
                              },
                            ]}
                          />
                        </View>
                      </Pressable>

                      <View style={styles.timeRow}>
                        <Text style={[styles.timeText, styles.tabular, { color: colors.inkSecondary }]}>
                          {formatTime(positionSec)}
                        </Text>
                        <Text style={[styles.timeText, styles.tabular, { color: colors.inkSecondary }]}>
                          {formatTime(activeDuration)}
                        </Text>
                      </View>
                    </View>

                    {/* Transport Controls */}
                    <View style={styles.controlsRow}>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Previous track"
                        disabled={!hasPrev}
                        onPress={() => void playPrevious()}
                        style={({ pressed }) => [
                          styles.controlCircle,
                          {
                            backgroundColor: colors.glassFillStrong,
                            borderColor: colors.glassBorderSubtle,
                            opacity: !hasPrev ? 0.35 : 1,
                            transform: [{ scale: pressed && hasPrev ? interaction.pressScale : 1 }],
                          },
                        ]}
                      >
                        <SkipBack size={18} color={colors.ink} strokeWidth={2} />
                      </Pressable>

                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Rewind 15 seconds"
                        onPress={() => skipBy(-15)}
                        style={({ pressed }) => [
                          styles.skipBtn,
                          {
                            backgroundColor: colors.glassFillStrong,
                            borderColor: colors.glassBorderSubtle,
                            transform: [{ scale: pressed ? interaction.pressScale : 1 }],
                          },
                        ]}
                      >
                        <RotateCcw size={16} color={colors.ink} strokeWidth={2} />
                        <Text style={[styles.skipLabel, { color: colors.ink }]}>15</Text>
                      </Pressable>

                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={isPlaying ? 'Pause' : 'Play'}
                        onPress={togglePlayPause}
                        style={({ pressed }) => [
                          shadows.accentGlow,
                          {
                            borderRadius: 999,
                            overflow: 'hidden',
                            transform: [{ scale: pressed ? interaction.orbPressScale : 1 }],
                          },
                        ]}
                      >
                        <LinearGradient
                          colors={gradients.primaryButton}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 1 }}
                          style={styles.playOrb}
                        >
                          {isLoading ? (
                            <ActivityIndicator size="small" color="#FFFFFF" />
                          ) : isPlaying ? (
                            <Pause size={26} color="#FFFFFF" strokeWidth={2.2} />
                          ) : (
                            <Play size={26} color="#FFFFFF" strokeWidth={2.2} style={{ marginLeft: 3 }} />
                          )}
                        </LinearGradient>
                      </Pressable>

                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Forward 15 seconds"
                        onPress={() => skipBy(15)}
                        style={({ pressed }) => [
                          styles.skipBtn,
                          {
                            backgroundColor: colors.glassFillStrong,
                            borderColor: colors.glassBorderSubtle,
                            transform: [{ scale: pressed ? interaction.pressScale : 1 }],
                          },
                        ]}
                      >
                        <RotateCw size={16} color={colors.ink} strokeWidth={2} />
                        <Text style={[styles.skipLabel, { color: colors.ink }]}>15</Text>
                      </Pressable>

                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Next track"
                        disabled={!hasNext}
                        onPress={() => void playNext()}
                        style={({ pressed }) => [
                          styles.controlCircle,
                          {
                            backgroundColor: colors.glassFillStrong,
                            borderColor: colors.glassBorderSubtle,
                            opacity: !hasNext ? 0.35 : 1,
                            transform: [{ scale: pressed && hasNext ? interaction.pressScale : 1 }],
                          },
                        ]}
                      >
                        <SkipForward size={18} color={colors.ink} strokeWidth={2} />
                      </Pressable>
                    </View>

                    {/* Playback Speed */}
                    <View style={styles.speedRow}>
                      {SPEED_OPTIONS.map((rate) => {
                        const active = Math.abs(playbackRate - rate) < 0.01;
                        return (
                          <Pressable
                            key={rate}
                            accessibilityRole="button"
                            accessibilityState={{ selected: active }}
                            onPress={() => setPlaybackRate(rate)}
                            style={[
                              styles.speedPill,
                              {
                                backgroundColor: active
                                  ? colors.badgeBg
                                  : dark
                                    ? 'rgba(255,255,255,0.06)'
                                    : 'rgba(255,255,255,0.72)',
                                borderColor: active ? colors.primary : colors.glassBorderSubtle,
                              },
                            ]}
                          >
                            <Text
                              style={[
                                styles.speedText,
                                styles.tabular,
                                { color: active ? colors.accentText : colors.inkSecondary },
                              ]}
                            >
                              {rate}x
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                ) : (
                  <View style={{ gap: 12 }}>
                    {book.overall_progress_pct > 0 ? (
                      <View style={{ gap: 6 }}>
                        <View style={styles.progressHeader}>
                          <Text style={{ color: colors.inkSecondary, fontSize: 11.5, fontWeight: '600' }}>
                            Overall Progress
                          </Text>
                          <Text style={[styles.tabular, { color: colors.accentText, fontSize: 12, fontWeight: '800' }]}>
                            {book.overall_progress_pct}%
                          </Text>
                        </View>
                        <ProgressBar progress={book.overall_progress_pct} height={7} />
                      </View>
                    ) : null}

                    {flatQueue.length > 0 ? (
                      <Pressable
                        onPress={handleStart}
                        accessibilityRole="button"
                        style={({ pressed }) => [
                          shadows.accentGlow,
                          {
                            borderRadius: radius.button,
                            overflow: 'hidden',
                            transform: [{ scale: pressed ? interaction.pressScale : 1 }],
                          },
                        ]}
                      >
                        <LinearGradient
                          colors={gradients.primaryButton}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 1 }}
                          style={styles.heroCta}
                        >
                          <Play size={17} color="#FFFFFF" strokeWidth={2.2} />
                          <Text style={styles.heroCtaText}>
                            {book.resume_track_id ? 'Resume Listening' : 'Start Audiobook'}
                          </Text>
                        </LinearGradient>
                      </Pressable>
                    ) : null}
                  </View>
                )}
              </LinearGradient>

              {book.description_en ? (
                <Text style={[styles.description, { color: colors.inkSecondary }]}>
                  {book.description_en}
                </Text>
              ) : null}

              {playerError ? (
                <View
                  accessibilityRole="alert"
                  style={[
                    styles.errorBanner,
                    { borderColor: '#FCA5A5', backgroundColor: colors.dangerBg },
                  ]}
                >
                  <Text style={{ color: colors.crimson, fontSize: 12.5, fontWeight: '700' }}>
                    {playerError}
                  </Text>
                </View>
              ) : null}

              {/* Chapters */}
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: colors.ink }]}>Chapters</Text>
                {book.chapters.length === 0 ? (
                  <View
                    style={[
                      styles.glassCard,
                      {
                        backgroundColor: colors.glassFill,
                        borderColor: colors.glassBorderSubtle,
                      },
                    ]}
                  >
                    <Text style={{ color: colors.inkSecondary, fontSize: 12.5 }}>
                      No chapters published for this audiobook yet.
                    </Text>
                  </View>
                ) : (
                  book.chapters.map((ch) => (
                    <View
                      key={ch.id}
                      style={[
                        styles.chapterCard,
                        shadows.card,
                        {
                          backgroundColor: colors.glassFillStrong,
                          borderColor: colors.glassBorderSubtle,
                          borderTopColor: colors.glassHighlight,
                        },
                      ]}
                    >
                      <View style={styles.chapterHeader}>
                        <View style={[styles.chapterBadge, { backgroundColor: colors.badgeBg }]}>
                          <Text style={[styles.tabular, { color: colors.accentText, fontSize: 10.5, fontWeight: '800' }]}>
                            CH {ch.chapter_no}
                          </Text>
                        </View>
                        <Text style={[styles.chapterTitle, { color: colors.ink }]}>
                          {ch.title_en}
                        </Text>
                        {ch.completed ? (
                          <CheckCircle2 size={18} color={colors.emerald} strokeWidth={2.2} />
                        ) : null}
                      </View>

                      {ch.tracks.length === 0 ? (
                        <Text style={{ color: colors.inkSecondary, fontSize: 12, paddingTop: 4 }}>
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
                              accessibilityState={{ disabled: unavailable, selected: active }}
                              onPress={() => playTrack(tr)}
                              style={({ pressed }) => [
                                styles.trackRow,
                                {
                                  backgroundColor: active
                                    ? dark
                                      ? 'rgba(99,102,241,0.20)'
                                      : 'rgba(79,70,229,0.09)'
                                    : dark
                                      ? 'rgba(255,255,255,0.03)'
                                      : 'rgba(248,250,252,0.75)',
                                  borderColor: active ? colors.primary : colors.glassBorderSubtle,
                                  opacity: unavailable ? 0.52 : 1,
                                  transform: [{ scale: pressed && !unavailable ? interaction.pressScale : 1 }],
                                },
                              ]}
                            >
                              <View
                                style={[
                                  styles.trackPlayIcon,
                                  {
                                    backgroundColor: active
                                      ? colors.primary
                                      : dark
                                        ? 'rgba(255,255,255,0.08)'
                                        : 'rgba(79,70,229,0.10)',
                                  },
                                ]}
                              >
                                {tr.locked ? (
                                  <Lock size={14} color={colors.amber} strokeWidth={2.2} />
                                ) : active && isPlaying ? (
                                  <Pause size={15} color="#FFFFFF" strokeWidth={2.2} />
                                ) : (
                                  <Play
                                    size={15}
                                    color={active ? '#FFFFFF' : colors.accentText}
                                    strokeWidth={2.2}
                                    style={{ marginLeft: 1.5 }}
                                  />
                                )}
                              </View>

                              <View style={{ flex: 1, gap: 2 }}>
                                <Text
                                  style={{
                                    color: active ? colors.accentText : colors.ink,
                                    fontWeight: '700',
                                    fontSize: 13,
                                  }}
                                >
                                  {tr.title_en}
                                </Text>
                                <Text
                                  style={[
                                    styles.tabular,
                                    { color: colors.inkSecondary, fontSize: 11.5 },
                                  ]}
                                >
                                  {formatTime(active ? activeDuration : tr.duration_sec)}
                                  {unavailable ? ' · Audio unavailable' : ''}
                                  {!active && tr.progress?.position_sec
                                    ? ` · Resume ${formatTime(tr.progress.position_sec)}`
                                    : ''}
                                </Text>
                              </View>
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
      </GlassScreen>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    gap: 14,
    paddingBottom: 32,
  },
  centerState: {
    paddingVertical: 56,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  glassCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 16,
  },
  unifiedCard: {
    borderRadius: 26,
    borderWidth: 1,
    padding: 16,
    gap: 14,
  },
  fallbackIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryBtn: {
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 999,
  },
  retryText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  heroRow: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'center',
  },
  coverFrame: {
    width: 88,
    height: 108,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
  },
  coverImg: {
    width: '100%',
    height: '100%',
  },
  coverFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroInfo: {
    flex: 1,
    gap: 4,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: 999,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 21,
  },
  titleMl: {
    fontSize: 12,
    lineHeight: 18,
  },
  narratorText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroCta: {
    minHeight: 48,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 20,
  },
  heroCtaText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '700',
  },
  playerSection: {
    gap: 12,
  },
  divider: {
    height: 1,
    width: '100%',
  },
  scrubTouchArea: {
    paddingVertical: 8,
    justifyContent: 'center',
  },
  scrubTrack: {
    height: 6,
    borderRadius: 999,
    justifyContent: 'center',
  },
  scrubFill: {
    height: 6,
    borderRadius: 999,
  },
  scrubThumb: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2.5,
    marginLeft: -8,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  controlCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 1,
  },
  skipLabel: {
    fontSize: 9.5,
    fontWeight: '800',
  },
  playOrb: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
  },
  speedRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  speedPill: {
    minWidth: 48,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
  },
  speedText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  description: {
    fontSize: 13,
    lineHeight: 19,
    paddingHorizontal: 2,
  },
  errorBanner: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    fontSize: 15.5,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  chapterCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  chapterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chapterBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  chapterTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    flex: 1,
  },
  trackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
    gap: 10,
  },
  trackPlayIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
});
