import { apiRequest } from '../../../services/apiClient';
import type { ApiSuccessEnvelope } from '../../../types';

export type MediaTaxonomyRef = {
  id: string;
  name_en: string;
  name_ml?: string | null;
};

export type VideoProgress = {
  position_sec: number;
  duration_sec: number;
  completed: boolean;
  playback_rate: number;
  last_watched_at?: string | null;
};

export type VideoClassItem = {
  id: string;
  slug: string;
  title_en: string;
  title_ml: string;
  description_en?: string | null;
  description_ml?: string | null;
  instructor_name?: string | null;
  class_type: string;
  difficulty_level: string;
  language: string;
  duration_sec: number;
  size_bytes: number;
  resolution?: string | null;
  is_premium: boolean;
  locked: boolean;
  has_video: boolean;
  thumbnail_url?: string | null;
  examination?: MediaTaxonomyRef | null;
  subject?: MediaTaxonomyRef | null;
  topic?: MediaTaxonomyRef | null;
  progress?: VideoProgress | null;
};

export type VideoClassDetail = VideoClassItem & {
  stream_url?: string | null;
  subtitle_url?: string | null;
  chapters: Array<{
    id: string;
    title_en: string;
    title_ml: string;
    start_sec: number;
    sort_order: number;
  }>;
  attachments: Array<{
    id: string;
    file_name: string;
    mime_type: string;
    size_bytes: number;
    url: string;
  }>;
};

export type AudioProgress = {
  position_sec: number;
  completed: boolean;
  playback_rate: number;
  last_played_at?: string | null;
};

export type AudioLessonItem = {
  id: string;
  title_en: string;
  title_ml: string;
  description_en?: string | null;
  description_ml?: string | null;
  instructor_name?: string | null;
  lesson_category: string;
  lang: string;
  duration_sec: number;
  bitrate_kbps?: number | null;
  size_bytes: number;
  is_premium: boolean;
  locked: boolean;
  cover_url?: string | null;
  stream_url?: string | null;
  examination?: MediaTaxonomyRef | null;
  subject?: MediaTaxonomyRef | null;
  audiobook?: { id: string; title_en: string; title_ml: string } | null;
  progress?: AudioProgress | null;
};

export type AudiobookItem = {
  id: string;
  slug: string;
  title_en: string;
  title_ml: string;
  description_en?: string | null;
  description_ml?: string | null;
  narrator?: string | null;
  total_duration_sec: number;
  chapters_count?: number;
  is_premium: boolean;
  cover_url?: string | null;
  examination?: MediaTaxonomyRef | null;
  subject?: MediaTaxonomyRef | null;
};

export type AudiobookTrack = {
  id: string;
  lang: string;
  title_en: string;
  title_ml: string;
  duration_sec: number;
  version: number;
  sort_order?: number;
  checksum_sha256: string;
  transcript_vtt?: string | null;
  locked: boolean;
  audio_available?: boolean;
  stream_url?: string | null;
  progress?: AudioProgress | null;
};

export type AudiobookChapter = {
  id: string;
  chapter_no: number;
  title_en: string;
  title_ml: string;
  completed?: boolean;
  tracks: AudiobookTrack[];
};

export type AudiobookDetail = AudiobookItem & {
  completed_chapters: number;
  total_chapters: number;
  overall_progress_pct: number;
  resume_track_id?: string | null;
  chapters: AudiobookChapter[];
};

export const mediaApiService = {
  async fetchClasses(params?: {
    q?: string;
    subject_id?: string;
    examination_id?: string;
    class_type?: string;
    page?: number;
  }): Promise<VideoClassItem[]> {
    const res = await apiRequest<ApiSuccessEnvelope<VideoClassItem[]>>('/api/v1/classes', {
      query: {
        q: params?.q?.trim() || undefined,
        subject_id: params?.subject_id || undefined,
        examination_id: params?.examination_id || undefined,
        class_type: params?.class_type || undefined,
        page: params?.page ?? 1,
        per_page: 25,
      },
    });
    return Array.isArray(res.data) ? res.data : [];
  },

  async fetchContinueWatching(): Promise<VideoClassItem[]> {
    const res = await apiRequest<ApiSuccessEnvelope<VideoClassItem[]>>('/api/v1/classes-continue-watching');
    return Array.isArray(res.data) ? res.data : [];
  },

  async fetchClassDetail(videoId: string): Promise<VideoClassDetail> {
    const res = await apiRequest<ApiSuccessEnvelope<VideoClassDetail>>(`/api/v1/classes/${videoId}`);
    return res.data;
  },

  async updateVideoProgress(
    videoId: string,
    payload: { position_sec: number; duration_sec?: number; completed?: boolean; playback_rate?: number },
  ): Promise<VideoProgress> {
    const res = await apiRequest<ApiSuccessEnvelope<VideoProgress>>(`/api/v1/classes/${videoId}/progress`, {
      method: 'POST',
      body: payload,
    });
    return res.data;
  },

  async markClassComplete(videoId: string): Promise<{ video_id: string; completed: boolean }> {
    const res = await apiRequest<ApiSuccessEnvelope<{ video_id: string; completed: boolean }>>(
      `/api/v1/classes/${videoId}/complete`,
      { method: 'POST' },
    );
    return res.data;
  },

  async fetchAudioLessons(params?: {
    q?: string;
    subject_id?: string;
    examination_id?: string;
    lesson_category?: string;
    page?: number;
  }): Promise<AudioLessonItem[]> {
    const res = await apiRequest<ApiSuccessEnvelope<AudioLessonItem[]>>('/api/v1/audio-lessons', {
      query: {
        q: params?.q?.trim() || undefined,
        subject_id: params?.subject_id || undefined,
        examination_id: params?.examination_id || undefined,
        lesson_category: params?.lesson_category || undefined,
        page: params?.page ?? 1,
        per_page: 25,
      },
    });
    return Array.isArray(res.data) ? res.data : [];
  },

  async fetchRecentlyPlayedAudio(): Promise<AudioLessonItem[]> {
    const res = await apiRequest<ApiSuccessEnvelope<AudioLessonItem[]>>('/api/v1/audio/recently-played');
    return Array.isArray(res.data) ? res.data : [];
  },

  async updateAudioProgress(
    trackId: string,
    payload: { position_sec: number; completed?: boolean; playback_rate?: number },
  ): Promise<AudioProgress> {
    const res = await apiRequest<ApiSuccessEnvelope<AudioProgress>>(`/api/v1/audio/${trackId}/progress`, {
      method: 'POST',
      body: payload,
    });
    return res.data;
  },

  async fetchAudiobooks(params?: { subject_id?: string; page?: number }): Promise<AudiobookItem[]> {
    const res = await apiRequest<ApiSuccessEnvelope<AudiobookItem[]>>('/api/v1/audiobooks', {
      query: {
        subject_id: params?.subject_id || undefined,
        page: params?.page ?? 1,
        per_page: 25,
      },
    });
    return Array.isArray(res.data) ? res.data : [];
  },

  async fetchAudiobookDetail(audiobookId: string): Promise<AudiobookDetail> {
    const res = await apiRequest<ApiSuccessEnvelope<AudiobookDetail>>(`/api/v1/audiobooks/${audiobookId}`);
    return res.data;
  },
};
