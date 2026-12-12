import { apiRequest } from '../../../services/apiClient';
import type { ApiSuccessEnvelope } from '../../../types';

export type AudiobookItem = {
  id: string;
  title_en?: string | null;
  title_ml?: string | null;
  description_en?: string | null;
  description_ml?: string | null;
  total_duration_sec?: number;
  tracks_count?: number;
};

export type AudiobookDetail = AudiobookItem & {
  tracks?: Array<{
    id: string;
    title_en?: string | null;
    title_ml?: string | null;
    duration_sec?: number;
    stream_url?: string | null;
  }>;
};

export const audiobookApiService = {
  async fetchAudiobooks(page = 1): Promise<AudiobookItem[]> {
    const res = await apiRequest<ApiSuccessEnvelope<AudiobookItem[]>>('/api/v1/audiobooks', {
      query: { page, per_page: 20 },
    });
    return Array.isArray(res.data) ? res.data : [];
  },

  async fetchAudiobookDetail(audiobookId: string): Promise<AudiobookDetail> {
    const res = await apiRequest<ApiSuccessEnvelope<AudiobookDetail>>(`/api/v1/audiobooks/${audiobookId}`);
    return res.data;
  },

  async saveProgress(trackId: string, positionSec: number, completed = false): Promise<void> {
    await apiRequest<ApiSuccessEnvelope<unknown>>(`/api/v1/audio/${trackId}/progress`, {
      method: 'POST',
      body: { position_sec: positionSec, completed },
    });
  },
};
