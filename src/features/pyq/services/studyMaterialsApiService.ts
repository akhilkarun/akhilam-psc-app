import { apiRequest } from '../../../services/apiClient';
import type { ApiSuccessEnvelope } from '../../../types';

export type StudyMaterialItem = {
  id: string;
  slug: string;
  type: string;
  version: number;
  is_premium: boolean;
  title?: string | null;
  title_ml?: string | null;
  title_en?: string | null;
  summary_ml?: string | null;
  summary_en?: string | null;
  category?: { id: string; name_en: string; name_ml?: string | null } | null;
  subject?: { id: string; name_en: string; name_ml?: string | null } | null;
};

export type StudyMaterialFileItem = {
  id: string;
  lang?: string;
  original_name?: string;
  file_name?: string;
  mime_type?: string;
  size_bytes: number;
  checksum_sha256?: string;
  page_count?: number | null;
  url?: string | null;
};

export type StudyMaterialTranslation = {
  title?: string | null;
  summary?: string | null;
  body_html?: string | null;
  keywords?: string[] | null;
};

export type StudyMaterialContentBlock = {
  id: string;
  lang: 'en' | 'ml' | string;
  type:
    | 'heading'
    | 'paragraph'
    | 'image'
    | 'image_caption'
    | 'two_column_image_text'
    | 'full_width_image'
    | 'gallery'
    | 'bullet_list'
    | 'numbered_list'
    | 'comparison_table'
    | 'timeline'
    | 'important_dates'
    | 'personality_profile'
    | 'fact_box'
    | 'remember_psc'
    | 'qa_block'
    | 'quote'
    | 'divider'
    | 'pdf_attachment'
    | string;
  sort_order: number;
  content: Record<string, unknown>;
  media_url?: string | null;
  media_meta?: Record<string, unknown> | null;
};

export type StudyMaterialDetail = StudyMaterialItem & {
  locked?: boolean;
  watermark_required?: boolean;
  body_ml?: string | null;
  body_en?: string | null;
  translations?: Record<string, StudyMaterialTranslation>;
  content_blocks?: {
    en?: StudyMaterialContentBlock[];
    ml?: StudyMaterialContentBlock[];
  };
  files?: StudyMaterialFileItem[];
};

export type OfflinePackageItem = {
  id: string;
  title_en?: string;
  title_ml?: string;
  version?: number;
  total_bytes?: number;
  items_count?: number;
};

export const studyMaterialsApiService = {
  async fetchMaterials(params?: {
    type?: string;
    topic_id?: string;
    subject_id?: string;
    q?: string;
    page?: number;
  }): Promise<StudyMaterialItem[]> {
    const res = await apiRequest<ApiSuccessEnvelope<StudyMaterialItem[]>>('/api/v1/study-materials', {
      query: {
        type: params?.type || undefined,
        topic_id: params?.topic_id || undefined,
        subject_id: params?.subject_id || undefined,
        q: params?.q?.trim() || undefined,
        page: params?.page ?? 1,
        per_page: 20,
      },
    });
    return Array.isArray(res.data) ? res.data : [];
  },

  async fetchMaterialDetail(materialId: string): Promise<StudyMaterialDetail> {
    const res = await apiRequest<ApiSuccessEnvelope<StudyMaterialDetail>>(
      `/api/v1/study-materials/${materialId}`,
    );
    return res.data;
  },

  async fetchSyncManifest(): Promise<OfflinePackageItem[]> {
    const res = await apiRequest<ApiSuccessEnvelope<{ packages?: OfflinePackageItem[] } | OfflinePackageItem[]>>(
      '/api/v1/sync/manifest',
    );
    return Array.isArray(res.data) ? res.data : res.data.packages ?? [];
  },

  async fetchMaterialDownload(
    materialId: string,
    lang?: string,
  ): Promise<{ download_url?: string; url?: string; files?: Array<{ url: string }> }> {
    const res = await apiRequest<
      ApiSuccessEnvelope<{ download_url?: string; url?: string; files?: Array<{ url: string }> }>
    >(`/api/v1/study-materials/${materialId}/download`, {
      query: lang ? { lang } : undefined,
    });
    return res.data;
  },

  async requestOfflineDownloadUrls(packageId: string): Promise<{ chunks: Array<{ index: number; url: string }> }> {
    const res = await apiRequest<ApiSuccessEnvelope<{ chunks: Array<{ index: number; url: string }> }>>(
      `/api/v1/offline-packages/${packageId}/download-url`,
      { method: 'POST', body: {} },
    );
    return res.data;
  },

  async syncBatch(operations: Array<{ client_op_id: string; type: string; payload: Record<string, unknown> }>): Promise<unknown> {
    const res = await apiRequest<ApiSuccessEnvelope<unknown>>('/api/v1/sync/batch', {
      method: 'POST',
      body: { operations },
    });
    return res.data;
  },
};
