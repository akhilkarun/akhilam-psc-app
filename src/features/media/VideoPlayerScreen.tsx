import { useLocalSearchParams, useRouter } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { CheckCircle2, FileText, Lock, RotateCcw, RotateCw } from 'lucide-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { AppShell } from '../../layouts/AppShell';
import { useAppTheme } from '../../theme';
import { openPdfInApp } from '../pdf/pdfViewerNavigation';
import { mediaApiService, type VideoClassDetail } from './services/mediaApiService';

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, '0')}:${rem.toString().padStart(2, '0')}`;
  }
  return `${mins}:${rem.toString().padStart(2, '0')}`;
}

const RATES = [1, 1.25, 1.5, 2, 0.75] as const;

export function VideoPlayerScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useAppTheme();

  const [detail, setDetail] = useState<VideoClassDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [completed, setCompleted] = useState(false);

  const lastSyncRef = useRef<number>(0);
  const latestPosRef = useRef<number>(0);
  const playbackRateRef = useRef<number>(1);
  playbackRateRef.current = playbackRate;

  const loadDetail = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await mediaApiService.fetchClassDetail(id);
      setDetail(data);
      setCompleted(Boolean(data.progress?.completed));
      if (data.progress?.playback_rate) {
        setPlaybackRate(data.progress.playback_rate);
      }
      latestPosRef.current = data.progress?.position_sec ?? 0;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load video class.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  const player = useVideoPlayer(detail?.stream_url ?? null, (p) => {
    p.loop = false;
    p.timeUpdateEventInterval = 2;
    if (detail?.progress?.position_sec && detail.progress.position_sec > 3) {
      p.currentTime = detail.progress.position_sec;
    }
    if (playbackRate !== 1) {
      p.playbackRate = playbackRate;
    }
  });

  useEffect(() => {
    if (!detail?.id || !detail.stream_url) return;

    const sub = player.addListener('timeUpdate', (payload) => {
      const pos = Math.floor(payload.currentTime ?? 0);
      latestPosRef.current = pos;
      const now = Date.now();
      if (now - lastSyncRef.current >= 10000) {
        lastSyncRef.current = now;
        void mediaApiService
          .updateVideoProgress(detail.id, {
            position_sec: pos,
            duration_sec: detail.duration_sec,
            playback_rate: playbackRateRef.current,
          })
          .catch(() => {});
      }
    });

    const endSub = player.addListener('playToEnd', () => {
      setCompleted(true);
      void mediaApiService.markClassComplete(detail.id).catch(() => {});
    });

    return () => {
      sub.remove();
      endSub.remove();
      if (latestPosRef.current > 0) {
        void mediaApiService
          .updateVideoProgress(detail.id, {
            position_sec: latestPosRef.current,
            duration_sec: detail.duration_sec,
            playback_rate: playbackRateRef.current,
          })
          .catch(() => {});
      }
    };
  }, [detail, player]);

  const cycleRate = () => {
    const idx = RATES.indexOf(playbackRate as (typeof RATES)[number]);
    const next = RATES[(idx + 1) % RATES.length] ?? 1;
    setPlaybackRate(next);
    player.playbackRate = next;
  };

  const handleMarkComplete = async () => {
    if (!detail) return;
    try {
      await mediaApiService.markClassComplete(detail.id);
      setCompleted(true);
    } catch (err) {
      Alert.alert('Unable to Update', err instanceof Error ? err.message : 'Please try again.');
    }
  };

  return (
    <AppShell title={detail?.title_en ?? 'Class Player'} showBack>
      <ScrollView contentContainerStyle={styles.container}>
        {loading ? (
          <ActivityIndicator style={{ marginTop: 48 }} color={colors.primary} />
        ) : error || !detail ? (
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={{ color: '#DC2626', fontWeight: '700', marginBottom: 10 }}>{error ?? 'Not found'}</Text>
            <Pressable onPress={() => void loadDetail()} style={[styles.btn, { backgroundColor: colors.primary }]}>
              <Text style={styles.btnText}>Retry</Text>
            </Pressable>
          </View>
        ) : (
          <>
            {detail.locked ? (
              <View style={styles.lockedBox}>
                <Lock size={28} color="#F59E0B" />
                <Text style={styles.lockedTitle}>Premium Class</Text>
                <Text style={styles.lockedDesc}>Upgrade to AKHILAM Pro to stream this recorded class.</Text>
              </View>
            ) : detail.stream_url ? (
              <View style={styles.playerWrap}>
                <VideoView
                  player={player}
                  style={styles.video}
                  fullscreenOptions={{ enable: true }}
                  allowsPictureInPicture
                  nativeControls
                  contentFit="contain"
                />
                <View style={styles.controlsBar}>
                  <Pressable onPress={() => player.seekBy(-10)} style={styles.ctrlBtn}>
                    <RotateCcw size={15} color="#FFFFFF" />
                    <Text style={styles.ctrlText}>-10s</Text>
                  </Pressable>
                  <Pressable onPress={() => player.seekBy(10)} style={styles.ctrlBtn}>
                    <RotateCw size={15} color="#FFFFFF" />
                    <Text style={styles.ctrlText}>+10s</Text>
                  </Pressable>
                  <Pressable onPress={cycleRate} style={styles.ctrlBtn}>
                    <Text style={styles.ctrlText}>Speed {playbackRate}x</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => void handleMarkComplete()}
                    style={[styles.ctrlBtn, completed && { backgroundColor: '#059669' }]}
                  >
                    <CheckCircle2 size={15} color="#FFFFFF" />
                    <Text style={styles.ctrlText}>{completed ? 'Completed' : 'Mark Done'}</Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <View style={styles.lockedBox}>
                <Text style={styles.lockedTitle}>Video Unavailable</Text>
                <Text style={styles.lockedDesc}>Media file is not attached yet.</Text>
              </View>
            )}

            <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.title, { color: colors.text }]}>{detail.title_en}</Text>
              {detail.title_ml ? (
                <Text style={[styles.subtitle, { color: colors.secondary }]}>{detail.title_ml}</Text>
              ) : null}
              <Text style={[styles.meta, { color: colors.secondary }]}>
                {detail.instructor_name ?? 'AKHILAM Faculty'} · {formatTime(detail.duration_sec)}
                {detail.subject ? ` · ${detail.subject.name_en}` : ''}
              </Text>
              {detail.description_en ? (
                <Text style={[styles.desc, { color: colors.text }]}>{detail.description_en}</Text>
              ) : null}
            </View>

            {detail.chapters.length > 0 ? (
              <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Chapters</Text>
                {detail.chapters.map((ch) => (
                  <Pressable
                    key={ch.id}
                    onPress={() => {
                      player.currentTime = ch.start_sec;
                      player.play();
                    }}
                    style={[styles.rowItem, { borderColor: colors.border }]}
                  >
                    <Text style={{ color: colors.text, fontWeight: '700', flex: 1 }}>{ch.title_en}</Text>
                    <Text style={{ color: colors.primary, fontWeight: '700', fontSize: 12 }}>
                      {formatTime(ch.start_sec)}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ) : null}

            {detail.attachments.length > 0 ? (
              <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Class Notes & Attachments</Text>
                {detail.attachments.map((att) => (
                  <Pressable
                    key={att.id}
                    onPress={() => {
                      if (!att.url) {
                        Alert.alert('Unable to Open File', 'This attachment is currently unavailable.');
                        return;
                      }
                      openPdfInApp(router, {
                        url: att.url,
                        title: att.file_name,
                        fileId: att.id,
                        mimeType: att.mime_type || 'application/pdf',
                      });
                    }}
                    style={[styles.rowItem, { borderColor: colors.border }]}
                  >
                    <FileText size={16} color={colors.primary} />
                    <Text style={{ color: colors.text, fontWeight: '600', flex: 1 }}>{att.file_name}</Text>
                  </Pressable>
                ))}
              </View>
            ) : null}
          </>
        )}
      </ScrollView>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 14, paddingBottom: 40 },
  playerWrap: { borderRadius: 14, overflow: 'hidden', backgroundColor: '#000000' },
  video: { width: '100%', aspectRatio: 16 / 9 },
  controlsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 10,
    backgroundColor: '#0F172A',
  },
  ctrlBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  ctrlText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  lockedBox: {
    borderRadius: 14,
    backgroundColor: '#0F172A',
    padding: 28,
    alignItems: 'center',
    gap: 8,
  },
  lockedTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  lockedDesc: { color: '#CBD5E1', fontSize: 13, textAlign: 'center' },
  card: { padding: 16, borderRadius: 14, borderWidth: 1, gap: 8 },
  title: { fontSize: 17, fontWeight: '800', lineHeight: 23 },
  subtitle: { fontSize: 13.5, fontWeight: '600' },
  meta: { fontSize: 12.5 },
  desc: { fontSize: 13.5, lineHeight: 20, marginTop: 4 },
  sectionTitle: { fontSize: 15, fontWeight: '800', marginBottom: 4 },
  rowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  btn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10, alignSelf: 'flex-start' },
  btnText: { color: '#FFFFFF', fontWeight: '700' },
});
