import { apiRequest } from '../../../services/apiClient';
import type { ApiSuccessEnvelope } from '../../../types';

export type ServerBookmark = {
  id: string;
  type: 'question' | 'material' | 'audiobook' | 'psc_alert';
  item_id: string;
  collection_name: string | null;
  created_at?: string;
};

export type ServerNote = {
  id: string;
  title: string;
  body: string;
  topic_uuid?: string | null;
  updated_at?: string;
};

export type MistakePoolItem = {
  id: string;
  source: 'incorrect' | 'difficult';
  missed_count: number;
  subject?: { id: string; name_en: string; name_ml?: string | null } | null;
  topic?: { id: string; name_en: string; name_ml?: string | null } | null;
  translations: Record<string, { body?: string }>;
};

export type MistakePoolResponse = {
  counts: { incorrect: number; difficult: number; total: number };
  items: MistakePoolItem[];
};

export const workspaceApiService = {
  async fetchMistakePool(type: 'all' | 'incorrect' | 'difficult' = 'all'): Promise<MistakePoolResponse> {
    const res = await apiRequest<ApiSuccessEnvelope<MistakePoolResponse>>('/api/v1/user/mistake-pool', {
      query: { type },
    });
    return res.data;
  },
  async fetchBookmarks(type?: ServerBookmark['type']): Promise<ServerBookmark[]> {
    const res = await apiRequest<ApiSuccessEnvelope<ServerBookmark[]>>('/api/v1/user/bookmarks', {
      query: type ? { type, per_page: 50 } : { per_page: 50 },
    });
    return Array.isArray(res.data) ? res.data : [];
  },

  async saveBookmark(params: {
    type: ServerBookmark['type'];
    itemId: string;
    collectionName?: string;
  }): Promise<ServerBookmark> {
    const res = await apiRequest<ApiSuccessEnvelope<ServerBookmark>>('/api/v1/user/bookmarks', {
      method: 'PUT',
      body: {
        type: params.type,
        item_id: params.itemId,
        ...(params.collectionName ? { collection_name: params.collectionName } : {}),
      },
    });
    return res.data;
  },

  async removeBookmark(itemOrBookmarkId: string): Promise<void> {
    await apiRequest<ApiSuccessEnvelope<null>>(`/api/v1/user/bookmarks/${itemOrBookmarkId}`, {
      method: 'DELETE',
    });
  },

  async fetchNotes(): Promise<ServerNote[]> {
    const res = await apiRequest<ApiSuccessEnvelope<ServerNote[]>>('/api/v1/user/notes');
    return Array.isArray(res.data) ? res.data : [];
  },

  async saveNote(clientUuid: string, payload: { title: string; body: string; topicUuid?: string }): Promise<ServerNote> {
    const res = await apiRequest<ApiSuccessEnvelope<ServerNote>>(`/api/v1/user/notes/${clientUuid}`, {
      method: 'PUT',
      body: {
        title: payload.title.trim(),
        body: payload.body.trim(),
        ...(payload.topicUuid ? { topic_uuid: payload.topicUuid } : {}),
      },
    });
    return res.data;
  },

  async deleteNote(noteUuid: string): Promise<void> {
    await apiRequest<ApiSuccessEnvelope<null>>(`/api/v1/user/notes/${noteUuid}`, {
      method: 'DELETE',
    });
  },
};
