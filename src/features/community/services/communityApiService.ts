import { apiRequest } from '../../../services/apiClient';
import type { ApiSuccessEnvelope } from '../../../types';

export type CommunityThreadItem = {
  id: string;
  title: string;
  body: string;
  author: { id?: string; name: string; is_guest?: boolean };
  replies_count: number;
  is_pinned?: boolean;
  created_at: string;
};

export const communityApiService = {
  async fetchThreads(page = 1): Promise<CommunityThreadItem[]> {
    const res = await apiRequest<ApiSuccessEnvelope<{ threads: CommunityThreadItem[] }>>(
      '/api/v1/community/threads',
      { query: { page, per_page: 20 } },
    );
    return res.data.threads ?? [];
  },

  async createThread(params: { title: string; body: string }): Promise<CommunityThreadItem> {
    const res = await apiRequest<ApiSuccessEnvelope<{ thread: CommunityThreadItem } | CommunityThreadItem>>(
      '/api/v1/community/threads',
      {
        method: 'POST',
        body: { title: params.title.trim(), body: params.body.trim() },
      },
    );
    return 'thread' in res.data ? res.data.thread : res.data;
  },
};
