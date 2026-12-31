import { useAudioPlayerStore } from '../audioPlayerStore';

jest.mock('../../features/media/services/mediaApiService', () => ({
  mediaApiService: {
    updateAudioProgress: jest.fn(async () => undefined),
  },
}));

describe('useAudioPlayerStore', () => {
  beforeEach(() => {
    useAudioPlayerStore.getState().stop();
  });

  it('loads a track into queue, plays, pauses, updates rate, and stops cleanly', async () => {
    const track = {
      id: 'track-1',
      title_en: 'Kerala Renaissance Part 1',
      title_ml: 'കേരള നവോത്ഥാനം ഭാഗം 1',
      stream_url: 'https://api.example.com/audio/track-1.mp3',
      duration_sec: 240,
    };

    await useAudioPlayerStore.getState().loadAndPlay(track, [track], 0);
    expect(useAudioPlayerStore.getState().currentTrack?.id).toBe('track-1');
    expect(useAudioPlayerStore.getState().isPlaying).toBe(true);

    useAudioPlayerStore.getState().togglePlayPause();
    expect(useAudioPlayerStore.getState().isPlaying).toBe(false);

    useAudioPlayerStore.getState().setPlaybackRate(1.5);
    expect(useAudioPlayerStore.getState().playbackRate).toBe(1.5);

    useAudioPlayerStore.getState().seekTo(999);
    expect(useAudioPlayerStore.getState().positionSec).toBe(240);

    useAudioPlayerStore.getState().stop();
    expect(useAudioPlayerStore.getState().currentTrack).toBeNull();
    expect(useAudioPlayerStore.getState().isPlaying).toBe(false);
  });
});
