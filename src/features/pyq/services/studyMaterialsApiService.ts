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

export type StudyMaterialDetail = StudyMaterialItem & {
  body_ml?: string | null;
  body_en?: string | null;
  files?: Array<{ id: string; file_name: string; mime_type: string; size_bytes: number; url: string }>;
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
  async fetchMaterials(params?: { type?: string; q?: string; page?: number }): Promise<StudyMaterialItem[]> {
    const res = await apiRequest<ApiSuccessEnvelope<StudyMaterialItem[]>>('/api/v1/study-materials', {
      query: {
        type: params?.type || undefined,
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

  async fetchMaterialDownload(materialId: string): Promise<{ url?: string; files?: Array<{ url: string }> }> {
    const res = await apiRequest<ApiSuccessEnvelope<{ url?: string; files?: Array<{ url: string }> }>>(
      `/api/v1/study-materials/${materialId}/download`,
    );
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
