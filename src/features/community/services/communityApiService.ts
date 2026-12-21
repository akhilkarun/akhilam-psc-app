import { apiRequest } from '../../../services/apiClient';
import type { ApiSuccessEnvelope } from '../../../types';

export type CommunityGroupItem = {
  id: string;
  slug: string;
  name_en: string;
  name_ml?: string | null;
  thread_count: number;
  is_moderated: boolean;
};

export type CommunityThreadItem = {
  id: string;
  thread_type?: 'doubt' | 'post';
  title: string;
  body: string;
  author: { id?: string; name: string; is_guest?: boolean } | null;
  examination?: { id: string; short_code?: string | null; name_en: string; name_ml?: string | null } | null;
  subject?: { id: string; name_en: string; name_ml?: string | null } | null;
  replies_count?: number;
  reply_count?: number;
  like_count?: number;
  liked?: boolean;
  is_pinned?: boolean;
  is_locked?: boolean;
  is_resolved?: boolean;
  created_at: string;
};

export type CommunityReplyItem = {
  id: string;
  parent_reply_id?: string | null;
  body: string;
  is_accepted: boolean;
  is_verified: boolean;
  verified_by?: { id: string; name: string } | null;
  upvote_count: number;
  upvoted: boolean;
  is_mine?: boolean;
  author: { id: string; name: string } | null;
  created_at: string | null;
};

export type CommunityLeaderboardEntry = {
  rank: number;
  user_id: string;
  name: string;
  district?: string | null;
  points: number;
  answers_count?: number;
  accepted_count?: number;
  verified_count?: number;
  battle_points?: number;
  battles_played?: number;
  total_correct?: number;
};

export type CommunityHubData = {
  joined_groups: CommunityItem[];
  suggested_groups: CommunityItem[];
  trending_doubts: CommunityThreadItem[];
  top_contributors: CommunityLeaderboardEntry[];
  stats: {
    joined_groups_count: number;
    open_battles_count: number;
    unanswered_doubts_count: number;
  };
};

export type GlobalBattleListItem = {
  id: string;
  title: string;
  mode: 'group' | '1v1' | 'topic' | 'exam';
  difficulty?: string | null;
  status: 'lobby' | 'active' | 'completed';
  question_count: number;
  duration_sec: number;
  participants_count: number;
  creator_name: string | null;
  subject?: { id: string; name_en: string } | null;
  examination?: { id: string; short_code?: string | null; name_en: string } | null;
  created_at?: string | null;
};

export type BattleHistoryItem = {
  battle_id: string;
  title: string;
  mode: string;
  status: string;
  score: number;
  correct_count: number;
  question_count: number;
  time_taken_ms: number;
  completed_at?: string | null;
};

export type BattleCompletionResult = {
  battle_id: string;
  status: string;
  is_draw: boolean;
  winner_user_id: string | null;
  leaderboard: Array<{
    rank: number;
    user_id: string;
    name: string;
    score: number;
    correct_count: number;
    time_taken_ms: number;
  }>;
};

export type CommunityConfig = {
  enabled: boolean;
  group_chat_only: boolean;
  direct_messaging_allowed: boolean;
  max_communities_per_user: number | null;
  allow_user_create_community: boolean;
  default_attachment_size_limit_mb: number;
  allowed_attachment_types: string[];
  message_edit_window_minutes: number;
  guidelines_version: string;
};

export type CommunityItem = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  visibility: 'public' | 'private' | 'approval';
  status: string;
  rules: string | null;
  member_count: number;
  member_limit: number | null;
  attachment_size_limit_mb: number;
  allowed_attachment_types: string[];
  exam_domain?: { id: string; code: string; name_en: string; name_ml?: string | null } | null;
  examination?: { id: string; short_code?: string | null; name_en: string; name_ml?: string | null } | null;
  my_role?: 'owner' | 'admin' | 'moderator' | 'member' | null;
  my_status?: 'active' | 'pending' | 'banned' | 'left' | null;
  is_joined: boolean;
  is_muted: boolean;
};

export type CommunityChatSummary = {
  community_id: string;
  name: string;
  visibility: string;
  member_count: number;
  unread_count: number;
  is_muted: boolean;
  last_message: {
    id: string;
    type: string;
    body: string | null;
    author_name: string | null;
    created_at: string | null;
  } | null;
};

export type CommunityMessageItem = {
  id: string;
  cursor_id: number;
  type: 'text' | 'image' | 'pdf' | 'document' | 'system' | 'announcement';
  body: string | null;
  is_pinned: boolean;
  is_mine: boolean;
  author: { id: string; name: string } | null;
  reply_to?: { id: string; body: string | null; author_name: string | null } | null;
  attachments: Array<{ id: string; original_name: string; mime: string; size: number; url: string }>;
  reactions: Array<{ emoji: string; count: number; reacted: boolean }>;
  edited_at?: string | null;
  created_at: string | null;
};

export type CommunityMemberItem = {
  id: string;
  name: string;
  role: 'owner' | 'admin' | 'moderator' | 'member';
  district?: string | null;
  qualification?: string | null;
  muted_until?: string | null;
  joined_at?: string | null;
  can_message?: boolean;
};

export type CommunityPollItem = {
  id: string;
  question: string;
  allow_multiple: boolean;
  is_closed: boolean;
  total_votes: number;
  creator_name: string | null;
  options: Array<{ id: string; label: string; votes_count: number; pct: number; voted: boolean }>;
  created_at: string | null;
};

export type CommunityBattleItem = {
  id: string;
  title: string;
  status: 'lobby' | 'active' | 'completed';
  question_count: number;
  duration_sec: number;
  participants_count: number;
  creator_name: string | null;
};

export type CommunityNotificationPrefs = {
  mentions: boolean;
  announcements: boolean;
  all_messages: boolean;
  polls: boolean;
  battles: boolean;
  muted_until: string | null;
  is_muted: boolean;
};

export const communityApiService = {
  async fetchConfig(): Promise<CommunityConfig> {
    const res = await apiRequest<ApiSuccessEnvelope<CommunityConfig>>('/api/v1/community/config');
    return res.data;
  },

  async discover(params?: {
    q?: string;
    exam_domain_id?: string;
    visibility?: string;
    sort?: 'popular' | 'newest';
    cursor?: string;
  }): Promise<{ items: CommunityItem[]; nextCursor: string | null; hasMore: boolean }> {
    const res = await apiRequest<
      ApiSuccessEnvelope<CommunityItem[]> & { meta?: { next_cursor?: string | null; has_more?: boolean } }
    >('/api/v1/communities/discover', { query: params });
    return {
      items: Array.isArray(res.data) ? res.data : [],
      nextCursor: res.meta?.next_cursor ?? null,
      hasMore: Boolean(res.meta?.has_more),
    };
  },

  async fetchMine(): Promise<CommunityItem[]> {
    const res = await apiRequest<ApiSuccessEnvelope<CommunityItem[]>>('/api/v1/communities/mine');
    return Array.isArray(res.data) ? res.data : [];
  },

  async createCommunity(payload: {
    name: string;
    description?: string;
    visibility?: 'public' | 'private' | 'approval';
    rules?: string;
  }): Promise<CommunityItem> {
    const res = await apiRequest<ApiSuccessEnvelope<CommunityItem>>('/api/v1/communities', {
      method: 'POST',
      body: payload,
    });
    return res.data;
  },

  async fetchCommunity(id: string): Promise<CommunityItem> {
    const res = await apiRequest<ApiSuccessEnvelope<CommunityItem>>(`/api/v1/communities/${id}`);
    return res.data;
  },

  async joinCommunity(id: string): Promise<{ status?: string; is_joined?: boolean }> {
    const res = await apiRequest<ApiSuccessEnvelope<{ status?: string; is_joined?: boolean }>>(
      `/api/v1/communities/${id}/join`,
      { method: 'POST' },
    );
    return res.data;
  },

  async leaveCommunity(id: string): Promise<void> {
    await apiRequest(`/api/v1/communities/${id}/leave`, { method: 'POST' });
  },

  async joinByInvite(codeOrToken: string): Promise<CommunityItem> {
    const res = await apiRequest<ApiSuccessEnvelope<CommunityItem>>('/api/v1/communities/join-by-invite', {
      method: 'POST',
      body: { code: codeOrToken.trim() },
    });
    return res.data;
  },

  async fetchInvite(id: string): Promise<{ code: string; deep_link: string; qr_payload: string; expires_at?: string | null }> {
    const res = await apiRequest<
      ApiSuccessEnvelope<{ code: string; deep_link: string; qr_payload: string; expires_at?: string | null }>
    >(`/api/v1/communities/${id}/invite`);
    return res.data;
  },

  async regenerateInvite(id: string): Promise<{ code: string; deep_link: string; qr_payload: string }> {
    const res = await apiRequest<ApiSuccessEnvelope<{ code: string; deep_link: string; qr_payload: string }>>(
      `/api/v1/communities/${id}/invite/regenerate`,
      { method: 'POST' },
    );
    return res.data;
  },

  async fetchJoinRequests(id: string): Promise<Array<{ id: string; user: { id: string; name: string }; status: string }>> {
    const res = await apiRequest<ApiSuccessEnvelope<Array<{ id: string; user: { id: string; name: string }; status: string }>>>(
      `/api/v1/communities/${id}/join-requests`,
    );
    return Array.isArray(res.data) ? res.data : [];
  },

  async reviewJoinRequest(id: string, requestId: string, action: 'approve' | 'reject'): Promise<void> {
    await apiRequest(`/api/v1/communities/${id}/join-requests/${requestId}/${action}`, { method: 'POST' });
  },

  async fetchChats(): Promise<CommunityChatSummary[]> {
    const res = await apiRequest<ApiSuccessEnvelope<CommunityChatSummary[]>>('/api/v1/communities/chats');
    return Array.isArray(res.data) ? res.data : [];
  },

  async fetchMessages(
    id: string,
    params?: { before?: number; after?: number; limit?: number },
  ): Promise<{
    pinned: CommunityMessageItem | null;
    messages: CommunityMessageItem[];
    hasMore: boolean;
    oldestCursor?: number | null;
    newestCursor?: number | null;
  }> {
    const res = await apiRequest<
      ApiSuccessEnvelope<{ pinned: CommunityMessageItem | null; messages: CommunityMessageItem[] }> & {
        meta?: { has_more?: boolean; oldest_cursor?: number | null; newest_cursor?: number | null };
      }
    >(`/api/v1/communities/${id}/messages`, { query: params });
    return {
      pinned: res.data.pinned ?? null,
      messages: res.data.messages ?? [],
      hasMore: Boolean(res.meta?.has_more),
      oldestCursor: res.meta?.oldest_cursor,
      newestCursor: res.meta?.newest_cursor,
    };
  },

  async sendMessage(
    id: string,
    payload: { body?: string; type?: 'text' | 'announcement'; reply_to_id?: string },
  ): Promise<CommunityMessageItem> {
    const res = await apiRequest<ApiSuccessEnvelope<CommunityMessageItem>>(`/api/v1/communities/${id}/messages`, {
      method: 'POST',
      body: payload,
    });
    return res.data;
  },

  async editMessage(messageId: string, body: string): Promise<CommunityMessageItem> {
    const res = await apiRequest<ApiSuccessEnvelope<CommunityMessageItem>>(`/api/v1/messages/${messageId}`, {
      method: 'PATCH',
      body: { body },
    });
    return res.data;
  },

  async deleteMessage(messageId: string): Promise<void> {
    await apiRequest(`/api/v1/messages/${messageId}`, { method: 'DELETE' });
  },

  async addReaction(messageId: string, emoji: string): Promise<void> {
    await apiRequest(`/api/v1/messages/${messageId}/reactions`, { method: 'POST', body: { emoji } });
  },

  async pinMessage(messageId: string, pinned = true): Promise<void> {
    await apiRequest(`/api/v1/messages/${messageId}/pin`, { method: pinned ? 'POST' : 'DELETE' });
  },

  async searchMessages(id: string, q: string): Promise<CommunityMessageItem[]> {
    const res = await apiRequest<ApiSuccessEnvelope<CommunityMessageItem[]>>(
      `/api/v1/communities/${id}/messages/search`,
      { query: { q } },
    );
    return Array.isArray(res.data) ? res.data : [];
  },

  async fetchMedia(
    id: string,
    type: 'images' | 'pdfs' | 'documents',
  ): Promise<Array<{ id: string; original_name: string; mime: string; size: number; url: string; author_name?: string }>> {
    const res = await apiRequest<
      ApiSuccessEnvelope<Array<{ id: string; original_name: string; mime: string; size: number; url: string; author_name?: string }>>
    >(`/api/v1/communities/${id}/media`, { query: { type } });
    return Array.isArray(res.data) ? res.data : [];
  },

  async markRead(id: string): Promise<void> {
    await apiRequest(`/api/v1/communities/${id}/read`, { method: 'POST' });
  },

  async fetchMembers(id: string, params?: { q?: string; role?: string }): Promise<CommunityMemberItem[]> {
    const res = await apiRequest<ApiSuccessEnvelope<CommunityMemberItem[]>>(`/api/v1/communities/${id}/members`, {
      query: params,
    });
    return Array.isArray(res.data) ? res.data : [];
  },

  async fetchMemberProfile(id: string, userId: string): Promise<CommunityMemberItem> {
    const res = await apiRequest<ApiSuccessEnvelope<CommunityMemberItem>>(
      `/api/v1/communities/${id}/members/${userId}`,
    );
    return res.data;
  },

  async moderateMember(
    id: string,
    userId: string,
    action: 'mute' | 'remove' | 'ban' | 'unban',
    hours = 24,
  ): Promise<void> {
    await apiRequest(`/api/v1/communities/${id}/members/${userId}/${action}`, {
      method: 'POST',
      body: action === 'mute' ? { hours } : {},
    });
  },

  async updateMemberRole(id: string, userId: string, role: 'admin' | 'moderator' | 'member'): Promise<void> {
    await apiRequest(`/api/v1/communities/${id}/members/${userId}/role`, {
      method: 'PATCH',
      body: { role },
    });
  },

  async fetchPosts(communityId: string): Promise<CommunityThreadItem[]> {
    const res = await apiRequest<ApiSuccessEnvelope<CommunityThreadItem[]>>(
      `/api/v1/communities/${communityId}/posts`,
    );
    return Array.isArray(res.data) ? res.data : [];
  },

  async createPost(communityId: string, payload: { title: string; body: string }): Promise<CommunityThreadItem> {
    const res = await apiRequest<ApiSuccessEnvelope<CommunityThreadItem>>(
      `/api/v1/communities/${communityId}/posts`,
      { method: 'POST', body: payload },
    );
    return res.data;
  },

  async fetchReplies(postId: string): Promise<Array<{ id: string; body: string; author?: { name: string } | null; created_at: string }>> {
    const res = await apiRequest<
      ApiSuccessEnvelope<Array<{ id: string; body: string; author?: { name: string } | null; created_at: string }>>
    >(`/api/v1/posts/${postId}/replies`);
    return Array.isArray(res.data) ? res.data : [];
  },

  async createReply(postId: string, body: string): Promise<void> {
    await apiRequest(`/api/v1/posts/${postId}/replies`, { method: 'POST', body: { body } });
  },

  async toggleLike(postId: string): Promise<{ liked: boolean; like_count: number }> {
    const res = await apiRequest<ApiSuccessEnvelope<{ liked: boolean; like_count: number }>>(
      `/api/v1/posts/${postId}/like`,
      { method: 'POST' },
    );
    return res.data;
  },

  async fetchPolls(communityId: string): Promise<CommunityPollItem[]> {
    const res = await apiRequest<ApiSuccessEnvelope<CommunityPollItem[]>>(`/api/v1/communities/${communityId}/polls`);
    return Array.isArray(res.data) ? res.data : [];
  },

  async createPoll(communityId: string, payload: { question: string; options: string[]; allow_multiple?: boolean }): Promise<void> {
    await apiRequest(`/api/v1/communities/${communityId}/polls`, { method: 'POST', body: payload });
  },

  async votePoll(pollId: string, optionId: string): Promise<void> {
    await apiRequest(`/api/v1/polls/${pollId}/vote`, { method: 'POST', body: { option_id: optionId } });
  },

  async fetchBattles(communityId: string): Promise<CommunityBattleItem[]> {
    const res = await apiRequest<ApiSuccessEnvelope<CommunityBattleItem[]>>(
      `/api/v1/communities/${communityId}/battles`,
    );
    return Array.isArray(res.data) ? res.data : [];
  },

  async createBattle(communityId: string, payload: { title: string; question_count?: number }): Promise<CommunityBattleItem> {
    const res = await apiRequest<ApiSuccessEnvelope<CommunityBattleItem>>(
      `/api/v1/communities/${communityId}/battles`,
      { method: 'POST', body: payload },
    );
    return res.data;
  },

  async startBattle(battleId: string): Promise<{
    battle_id: string;
    duration_sec: number;
    questions: Array<{
      position: number;
      question_id: string;
      translations: Record<string, { body?: string }>;
      options: Array<{ key: string; texts: Record<string, string> }>;
    }>;
  }> {
    const res = await apiRequest<
      ApiSuccessEnvelope<{
        battle_id: string;
        duration_sec: number;
        questions: Array<{
          position: number;
          question_id: string;
          translations: Record<string, { body?: string }>;
          options: Array<{ key: string; texts: Record<string, string> }>;
        }>;
      }>
    >(`/api/v1/quiz-battles/${battleId}/start`, { method: 'POST' });
    return res.data;
  },

  async submitBattleAnswer(
    battleId: string,
    payload: { question_id: string; selected_key: string | null; time_spent_ms?: number },
  ): Promise<{ is_correct: boolean; correct_key: string }> {
    const res = await apiRequest<ApiSuccessEnvelope<{ is_correct: boolean; correct_key: string }>>(
      `/api/v1/quiz-battles/${battleId}/answer`,
      { method: 'POST', body: payload },
    );
    return res.data;
  },

  async fetchBattleLeaderboard(
    battleId: string,
  ): Promise<{ title: string; leaderboard: Array<{ rank: number; user_id: string; name: string; score: number; correct_count: number }> }> {
    const res = await apiRequest<
      ApiSuccessEnvelope<{
        title: string;
        leaderboard: Array<{ rank: number; user_id: string; name: string; score: number; correct_count: number }>;
      }>
    >(`/api/v1/quiz-battles/${battleId}/leaderboard`);
    return res.data;
  },

  async submitReport(payload: {
    community_id?: string;
    reportable_type: 'message' | 'post' | 'member' | 'community';
    reportable_id: string;
    reason: string;
    details?: string;
  }): Promise<void> {
    await apiRequest('/api/v1/reports', { method: 'POST', body: payload });
  },

  async fetchReports(communityId: string): Promise<Array<{ id: string; reportable_type: string; reason: string; status: string; reporter_name?: string }>> {
    const res = await apiRequest<
      ApiSuccessEnvelope<Array<{ id: string; reportable_type: string; reason: string; status: string; reporter_name?: string }>>
    >(`/api/v1/communities/${communityId}/reports`);
    return Array.isArray(res.data) ? res.data : [];
  },

  async resolveReport(reportId: string, status: 'resolved' | 'dismissed', actionTaken?: string): Promise<void> {
    await apiRequest(`/api/v1/reports/${reportId}/resolve`, {
      method: 'POST',
      body: { status, ...(actionTaken ? { action_taken: actionTaken } : {}) },
    });
  },

  async blockUser(communityId: string, userId: string): Promise<void> {
    await apiRequest(`/api/v1/communities/${communityId}/block-user`, {
      method: 'POST',
      body: { user_id: userId },
    });
  },

  async unblockUser(communityId: string, userId: string): Promise<void> {
    await apiRequest(`/api/v1/communities/${communityId}/block-user/${userId}`, { method: 'DELETE' });
  },

  async fetchBlockedUsers(): Promise<Array<{ id: string; name: string; blocked_at?: string }>> {
    const res = await apiRequest<ApiSuccessEnvelope<Array<{ id: string; name: string; blocked_at?: string }>>>(
      '/api/v1/me/blocked-users',
    );
    return Array.isArray(res.data) ? res.data : [];
  },

  async fetchGroupNotificationSettings(communityId: string): Promise<CommunityNotificationPrefs> {
    const res = await apiRequest<ApiSuccessEnvelope<CommunityNotificationPrefs>>(
      `/api/v1/communities/${communityId}/notification-settings`,
    );
    return res.data;
  },

  async updateGroupNotificationSettings(
    communityId: string,
    payload: Partial<CommunityNotificationPrefs> & { muted_hours?: number | null },
  ): Promise<CommunityNotificationPrefs> {
    const res = await apiRequest<ApiSuccessEnvelope<CommunityNotificationPrefs>>(
      `/api/v1/communities/${communityId}/notification-settings`,
      { method: 'PUT', body: payload },
    );
    return res.data;
  },

  async fetchGlobalNotificationSettings(): Promise<CommunityNotificationPrefs> {
    const res = await apiRequest<ApiSuccessEnvelope<CommunityNotificationPrefs>>(
      '/api/v1/me/community-notification-settings',
    );
    return res.data;
  },

  async updateGlobalNotificationSettings(
    payload: Partial<CommunityNotificationPrefs>,
  ): Promise<CommunityNotificationPrefs> {
    const res = await apiRequest<ApiSuccessEnvelope<CommunityNotificationPrefs>>(
      '/api/v1/me/community-notification-settings',
      { method: 'PUT', body: payload },
    );
    return res.data;
  },

  // Backward-compatible legacy helpers kept for existing callers
  async fetchGroups(): Promise<CommunityGroupItem[]> {
    const res = await apiRequest<ApiSuccessEnvelope<CommunityGroupItem[]>>('/api/v1/community/groups');
    return Array.isArray(res.data) ? res.data : [];
  },

  async fetchThreads(page = 1, categoryId?: string): Promise<CommunityThreadItem[]> {
    const res = await apiRequest<ApiSuccessEnvelope<{ threads: CommunityThreadItem[] }>>(
      '/api/v1/community/threads',
      { query: { page, per_page: 20, ...(categoryId ? { category_id: categoryId } : {}) } },
    );
    return res.data.threads ?? [];
  },

  async createThread(params: {
    title: string;
    body: string;
    examId?: string;
    categoryId?: string;
    subjectId?: string;
    topicId?: string;
    threadType?: 'doubt' | 'discussion' | 'post';
    categoryTag?: string;
    communityId?: string;
  }): Promise<CommunityThreadItem> {
    const res = await apiRequest<ApiSuccessEnvelope<{ thread: CommunityThreadItem } | CommunityThreadItem>>(
      '/api/v1/community/threads',
      {
        method: 'POST',
        body: {
          title: params.title.trim(),
          body: params.body.trim(),
          ...(params.examId ? { examination_id: params.examId } : {}),
          ...(params.categoryId ? { exam_category_id: params.categoryId } : {}),
          ...(params.subjectId ? { subject_id: params.subjectId } : {}),
          ...(params.topicId ? { topic_id: params.topicId } : {}),
          ...(params.threadType ? { thread_type: params.threadType } : {}),
          ...(params.categoryTag ? { category_tag: params.categoryTag } : {}),
          ...(params.communityId ? { community_id: params.communityId } : {}),
        },
      },
    );
    return 'thread' in res.data ? res.data.thread : res.data;
  },

  async saveThreadBookmark(threadId: string): Promise<{ id: string }> {
    const res = await apiRequest<ApiSuccessEnvelope<{ id: string }>>('/api/v1/user/bookmarks', {
      method: 'PUT',
      body: { type: 'community_thread', item_id: threadId },
    });
    return res.data;
  },

  async removeBookmark(bookmarkUuid: string): Promise<void> {
    await apiRequest(`/api/v1/user/bookmarks/${bookmarkUuid}`, { method: 'DELETE' });
  },

  async fetchHub(): Promise<CommunityHubData> {
    const res = await apiRequest<ApiSuccessEnvelope<CommunityHubData>>('/api/v1/community/hub');
    return res.data;
  },

  async fetchLeaderboard(params?: {
    period?: 'weekly' | 'monthly' | 'all';
    type?: 'contributors' | 'battles';
  }): Promise<{ type: string; period: string; entries: CommunityLeaderboardEntry[] }> {
    const res = await apiRequest<ApiSuccessEnvelope<{ type: string; period: string; entries: CommunityLeaderboardEntry[] }>>(
      '/api/v1/community/leaderboard',
      { query: params },
    );
    return res.data;
  },

  async fetchDoubts(params?: {
    q?: string;
    examId?: string;
    subjectId?: string;
    filter?: 'all' | 'unanswered' | 'answered' | 'verified';
    sort?: 'latest' | 'popular';
    page?: number;
  }): Promise<CommunityThreadItem[]> {
    const res = await apiRequest<ApiSuccessEnvelope<{ threads: CommunityThreadItem[] }>>(
      '/api/v1/community/threads',
      {
        query: {
          page: params?.page ?? 1,
          per_page: 25,
          ...(params?.q ? { q: params.q } : {}),
          ...(params?.examId ? { exam_id: params.examId } : {}),
          ...(params?.subjectId ? { subject_id: params.subjectId } : {}),
          ...(params?.filter ? { filter: params.filter } : {}),
          ...(params?.sort ? { sort: params.sort } : {}),
        },
      },
    );
    return res.data.threads ?? [];
  },

  async fetchThreadDetail(threadId: string): Promise<CommunityThreadItem> {
    const res = await apiRequest<ApiSuccessEnvelope<{ thread: CommunityThreadItem }>>(
      `/api/v1/community/threads/${threadId}`,
    );
    return res.data.thread;
  },

  async deleteThread(threadId: string): Promise<void> {
    await apiRequest(`/api/v1/community/threads/${threadId}`, { method: 'DELETE' });
  },

  async fetchThreadReplies(threadId: string): Promise<CommunityReplyItem[]> {
    const res = await apiRequest<ApiSuccessEnvelope<CommunityReplyItem[]>>(`/api/v1/posts/${threadId}/replies`);
    return Array.isArray(res.data) ? res.data : [];
  },

  async createThreadReply(threadId: string, body: string, parentReplyId?: string): Promise<CommunityReplyItem> {
    const res = await apiRequest<ApiSuccessEnvelope<CommunityReplyItem>>(
      `/api/v1/posts/${threadId}/replies`,
      { method: 'POST', body: { body: body.trim(), ...(parentReplyId ? { parent_reply_id: parentReplyId } : {}) } },
    );
    return res.data;
  },

  async toggleReplyUpvote(replyId: string): Promise<{ upvoted: boolean; upvote_count: number }> {
    const res = await apiRequest<ApiSuccessEnvelope<{ upvoted: boolean; upvote_count: number }>>(
      `/api/v1/replies/${replyId}/upvote`,
      { method: 'POST' },
    );
    return res.data;
  },

  async acceptReply(replyId: string): Promise<void> {
    await apiRequest(`/api/v1/replies/${replyId}/accept`, { method: 'POST' });
  },

  async fetchGlobalBattles(params?: { status?: string; mode?: string }): Promise<{
    battles: GlobalBattleListItem[];
    history: BattleHistoryItem[];
  }> {
    const res = await apiRequest<ApiSuccessEnvelope<{ battles: GlobalBattleListItem[]; history: BattleHistoryItem[] }>>(
      '/api/v1/quiz-battles',
      { query: params },
    );
    return res.data;
  },

  async matchmakeBattle(params: {
    mode?: '1v1' | 'topic' | 'exam';
    subject_id?: string;
    examination_id?: string;
    difficulty?: 'easy' | 'medium' | 'hard';
    question_count?: number;
  }): Promise<{
    battle_id: string;
    title: string;
    mode: string;
    status: 'lobby' | 'active' | 'completed';
    question_count: number;
    duration_sec: number;
    matched: boolean;
  }> {
    const res = await apiRequest<ApiSuccessEnvelope<{
      battle_id: string;
      title: string;
      mode: string;
      status: 'lobby' | 'active' | 'completed';
      question_count: number;
      duration_sec: number;
      matched: boolean;
    }>>('/api/v1/quiz-battles/matchmake', { method: 'POST', body: params });
    return res.data;
  },

  async joinBattle(battleId: string): Promise<void> {
    await apiRequest(`/api/v1/quiz-battles/${battleId}/join`, { method: 'POST' });
  },

  async completeBattle(battleId: string): Promise<BattleCompletionResult> {
    const res = await apiRequest<ApiSuccessEnvelope<BattleCompletionResult>>(
      `/api/v1/quiz-battles/${battleId}/complete`,
      { method: 'POST' },
    );
    return res.data;
  },

  async toggleFollowUser(targetUserId: string): Promise<{ following: boolean }> {
    const res = await apiRequest<ApiSuccessEnvelope<{ following: boolean }>>(
      `/api/v1/community/users/${targetUserId}/follow`,
      { method: 'POST' },
    );
    return res.data;
  },

  async removeReaction(messageId: string, emoji: string): Promise<void> {
    await apiRequest(`/api/v1/messages/${messageId}/reactions/${encodeURIComponent(emoji)}`, {
      method: 'DELETE',
    });
  },

  async closePoll(pollId: string): Promise<void> {
    await apiRequest(`/api/v1/polls/${pollId}/close`, { method: 'POST' });
  },

  async updateReply(replyId: string, body: string): Promise<void> {
    await apiRequest(`/api/v1/replies/${replyId}`, { method: 'PATCH', body: { body } });
  },

  async deleteReply(replyId: string): Promise<void> {
    await apiRequest(`/api/v1/replies/${replyId}`, { method: 'DELETE' });
  },

  async verifyReply(replyId: string): Promise<void> {
    await apiRequest(`/api/v1/replies/${replyId}/verify`, { method: 'POST' });
  },
};
