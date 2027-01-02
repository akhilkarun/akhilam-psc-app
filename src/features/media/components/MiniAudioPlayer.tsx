import { Pause, Play, SkipBack, SkipForward, X } from 'lucide-react-native';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAudioPlayerStore } from '../../../stores/audioPlayerStore';
import { useAppTheme } from '../../../theme';

function formatSec(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, '0')}`;
}

const SPEED_OPTIONS = [1, 1.25, 1.5, 2, 0.75] as const;

export function MiniAudioPlayer() {
  const { colors, dark } = useAppTheme();
  const {
    currentTrack,
    isPlaying,
    isLoading,
    positionSec,
    durationSec,
    playbackRate,
    error,
    togglePlayPause,
    skipBy,
    setPlaybackRate,
    stop,
  } = useAudioPlayerStore();

  if (!currentTrack || (!isPlaying && !isLoading)) return null;

  const progressPct = durationSec > 0 ? Math.min(100, Math.round((positionSec / durationSec) * 100)) : 0;
  const nextSpeed = () => {
    const idx = SPEED_OPTIONS.indexOf(playbackRate as (typeof SPEED_OPTIONS)[number]);
    const next = SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length] ?? 1;
    setPlaybackRate(next);
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: dark ? colors.surface : '#0F172A',
          borderColor: dark ? colors.border : '#1E293B',
        },
      ]}
    >
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
      </View>

      <View style={styles.row}>
        <View style={styles.meta}>
          <Text numberOfLines={1} style={styles.title}>
            {currentTrack.title_en}
          </Text>
          <Text numberOfLines={1} style={error ? styles.errorText : styles.subtitle}>
            {error
              ? error
              : `${formatSec(positionSec)} / ${formatSec(durationSec)}${currentTrack.subtitle ? ` · ${currentTrack.subtitle}` : ''}`}
          </Text>
        </View>

        <View style={styles.controls}>
          <Pressable accessibilityRole="button" accessibilityLabel="Playback speed" onPress={nextSpeed} style={styles.speedPill}>
            <Text style={styles.speedText}>{playbackRate}x</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Rewind 15 seconds" onPress={() => skipBy(-15)} style={styles.iconBtn}>
            <SkipBack size={16} color="#E2E8F0" />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isPlaying ? 'Pause' : 'Play'}
            disabled={isLoading}
            onPress={togglePlayPause}
            style={styles.playBtn}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color="#0F172A" />
            ) : isPlaying ? (
              <Pause size={16} color="#0F172A" />
            ) : (
              <Play size={16} color="#0F172A" />
            )}
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Forward 15 seconds" onPress={() => skipBy(15)} style={styles.iconBtn}>
            <SkipForward size={16} color="#E2E8F0" />
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Close player" onPress={stop} style={styles.iconBtn}>
            <X size={16} color="#94A3B8" />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 1,
    paddingBottom: 8,
    paddingTop: 4,
    paddingHorizontal: 14,
  },
  progressTrack: {
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.16)',
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#F59E0B',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  meta: {
    flex: 1,
    gap: 2,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '700',
  },
  subtitle: {
    color: '#94A3B8',
    fontSize: 11,
  },
  errorText: {
    color: '#FCA5A5',
    fontSize: 11,
    fontWeight: '600',
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  speedPill: {
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  speedText: {
    color: '#F8FAFC',
    fontSize: 11,
    fontWeight: '700',
  },
  iconBtn: {
    padding: 6,
  },
  playBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F59E0B',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
