import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { create } from 'zustand';
import { mediaApiService } from '../features/media/services/mediaApiService';

export type QueueAudioTrack = {
  id: string;
  title_en: string;
  title_ml: string;
  subtitle?: string | null;
  stream_url: string;
  cover_url?: string | null;
  duration_sec: number;
  initial_position_sec?: number;
  playback_rate?: number;
};

type AudioPlayerState = {
  currentTrack: QueueAudioTrack | null;
  queue: QueueAudioTrack[];
  queueIndex: number;
  isPlaying: boolean;
  isLoading: boolean;
  positionSec: number;
  durationSec: number;
  playbackRate: number;
  error: string | null;
  loadAndPlay: (track: QueueAudioTrack, queue?: QueueAudioTrack[], startIndex?: number) => Promise<void>;
  togglePlayPause: () => void;
  seekTo: (seconds: number) => void;
  skipBy: (deltaSeconds: number) => void;
  setPlaybackRate: (rate: number) => void;
  playNext: () => Promise<void>;
  playPrevious: () => Promise<void>;
  stop: () => void;
};

let activePlayer: AudioPlayer | null = null;
let statusSub: { remove: () => void } | null = null;
let lastProgressSyncAt = 0;
let loadSequence = 0;

function cleanupPlayer() {
  if (statusSub) {
    statusSub.remove();
    statusSub = null;
  }
  if (activePlayer) {
    try {
      activePlayer.pause();
      activePlayer.remove();
    } catch {
      // ignore cleanup errors
    }
    activePlayer = null;
  }
}

async function syncProgress(trackId: string, positionSec: number, completed: boolean, rate: number) {
  try {
    await mediaApiService.updateAudioProgress(trackId, {
      position_sec: Math.max(0, Math.floor(positionSec)),
      completed,
      playback_rate: rate,
    });
  } catch {
    // Non-fatal background sync
  }
}

export const useAudioPlayerStore = create<AudioPlayerState>((set, get) => ({
  currentTrack: null,
  queue: [],
  queueIndex: 0,
  isPlaying: false,
  isLoading: false,
  positionSec: 0,
  durationSec: 0,
  playbackRate: 1,
  error: null,

  loadAndPlay: async (track, queue, startIndex) => {
    const seq = ++loadSequence;
    const prev = get().currentTrack;
    if (prev && prev.id !== track.id) {
      void syncProgress(prev.id, get().positionSec, false, get().playbackRate);
    }

    cleanupPlayer();

    const nextQueue = queue && queue.length > 0 ? queue : [track];
    const nextIndex = typeof startIndex === 'number' ? startIndex : Math.max(0, nextQueue.findIndex((t) => t.id === track.id));

    set({
      currentTrack: track,
      queue: nextQueue,
      queueIndex: nextIndex,
      isLoading: true,
      isPlaying: false,
      positionSec: track.initial_position_sec ?? 0,
      durationSec: track.duration_sec,
      playbackRate: track.playback_rate ?? get().playbackRate ?? 1,
      error: null,
    });

    try {
      await setAudioModeAsync({
        playsInSilentMode: true,
        shouldPlayInBackground: true,
        interruptionMode: 'doNotMix',
      });

      if (seq !== loadSequence) {
        return;
      }

      const player = createAudioPlayer({ uri: track.stream_url }, { updateInterval: 500 });
      activePlayer = player;

      const rate = track.playback_rate ?? get().playbackRate ?? 1;
      if (rate !== 1) {
        player.setPlaybackRate(rate);
      }

      if (track.initial_position_sec && track.initial_position_sec > 0 && track.initial_position_sec < track.duration_sec - 3) {
        void player.seekTo(track.initial_position_sec);
      }

      try {
        player.setActiveForLockScreen(true, {
          title: track.title_en,
          artist: track.subtitle ?? 'AKHILAM PSC',
        });
      } catch {
        // Lock screen controls optional on web/unsupported environments
      }

      statusSub = player.addListener('playbackStatusUpdate', (status) => {
        if (seq !== loadSequence) {
          return;
        }
        const statusWithError = status as { error?: unknown; playing?: boolean; isBuffering?: boolean; currentTime?: number; duration?: number; didJustFinish?: boolean };
        if (statusWithError.error) {
          const msg =
            typeof statusWithError.error === 'string'
              ? statusWithError.error
              : 'Audio playback failed. Check your connection and try again.';
          set({ isPlaying: false, isLoading: false, error: msg });
          return;
        }

        const pos = Math.floor(status.currentTime ?? 0);
        const dur = Math.floor(status.duration ?? track.duration_sec);
        set({
          isPlaying: Boolean(status.playing),
          isLoading: Boolean(status.isBuffering),
          positionSec: pos,
          durationSec: dur > 0 ? dur : track.duration_sec,
          error: null,
        });

        const now = Date.now();
        if (now - lastProgressSyncAt >= 10000 && status.playing) {
          lastProgressSyncAt = now;
          void syncProgress(track.id, pos, false, get().playbackRate);
        }

        if (status.didJustFinish) {
          void syncProgress(track.id, dur > 0 ? dur : track.duration_sec, true, get().playbackRate);
          void get().playNext();
        }
      });

      player.play();
      set({ isPlaying: true, isLoading: false });
    } catch (err) {
      if (seq !== loadSequence) {
        return;
      }
      set({
        isLoading: false,
        isPlaying: false,
        error: err instanceof Error ? err.message : 'Unable to play audio stream.',
      });
    }
  },

  togglePlayPause: () => {
    const { isPlaying, currentTrack, positionSec, playbackRate } = get();
    if (!activePlayer || !currentTrack) return;

    if (isPlaying) {
      activePlayer.pause();
      set({ isPlaying: false });
      void syncProgress(currentTrack.id, positionSec, false, playbackRate);
    } else {
      activePlayer.play();
      set({ isPlaying: true });
    }
  },

  seekTo: (seconds) => {
    const { durationSec } = get();
    if (!activePlayer) return;
    const clamped = Math.max(0, Math.min(seconds, durationSec > 0 ? durationSec : seconds));
    void activePlayer.seekTo(clamped);
    set({ positionSec: Math.floor(clamped) });
  },

  skipBy: (deltaSeconds) => {
    get().seekTo(get().positionSec + deltaSeconds);
  },

  setPlaybackRate: (rate) => {
    if (activePlayer) {
      activePlayer.setPlaybackRate(rate);
    }
    set({ playbackRate: rate });
  },

  playNext: async () => {
    const { queue, queueIndex } = get();
    if (queueIndex + 1 < queue.length) {
      const next = queue[queueIndex + 1];
      if (next) {
        await get().loadAndPlay(next, queue, queueIndex + 1);
        return;
      }
    }
    set({ isPlaying: false });
  },

  playPrevious: async () => {
    const { queue, queueIndex, positionSec } = get();
    if (positionSec > 5) {
      get().seekTo(0);
      return;
    }
    if (queueIndex > 0) {
      const prev = queue[queueIndex - 1];
      if (prev) {
        await get().loadAndPlay(prev, queue, queueIndex - 1);
      }
    }
  },

  stop: () => {
    loadSequence += 1;
    const { currentTrack, positionSec, playbackRate } = get();
    if (currentTrack) {
      void syncProgress(currentTrack.id, positionSec, false, playbackRate);
    }
    cleanupPlayer();
    set({
      currentTrack: null,
      queue: [],
      queueIndex: 0,
      isPlaying: false,
      isLoading: false,
      positionSec: 0,
      durationSec: 0,
      error: null,
    });
  },
}));
