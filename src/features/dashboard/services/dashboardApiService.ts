import { apiRequest } from '../../../services/apiClient';
import type { ApiSuccessEnvelope } from '../../../types';

export type DashboardPayload = {
  greeting_name: string;
  target_label: string;
  primary_exam_category?: { id: string; slug: string; name: string } | null;
  stats: {
    streak_days: number;
    daily_goal_minutes: number;
    studied_today_minutes: number;
    daily_goal_completion_pct: number;
    questions_attempted: number;
    correct_count: number;
    wrong_count: number;
    accuracy_pct: number;
    pyqs_solved: number;
    available_questions: number;
    state_rank: number | null;
  };
  daily_quiz?: {
    available?: boolean;
    id?: string;
    title?: string;
    question_count?: number;
    duration_sec?: number;
    attempted?: boolean;
  } | null;
  continue_learning: Array<{
    id?: string;
    type?: string;
    title: string;
    subtitle?: string;
    progress_pct?: number;
  }>;
  upcoming_exams: Array<{
    id: string;
    title: string;
    subtitle?: string;
    exam_date?: string | null;
    days_left?: number | null;
  }>;
  psc_alerts: Array<{
    id: string;
    title: string;
    subtitle?: string;
    published_at?: string | null;
    is_urgent?: boolean;
  }>;
  current_affairs: Array<{
    id: string;
    title: string;
    summary?: string | null;
    category?: string | null;
    published_date?: string | null;
  }>;
  notifications?: {
    unread_count?: number;
    recent?: Array<{
      id: string;
      title: string;
      body?: string;
      created_at?: string;
      read_at?: string | null;
    }>;
  };
};

export type PscAlertItem = {
  id: string;
  alert_type?: string;
  notification_no?: string | null;
  title_en?: string;
  title_ml?: string;
  title?: string;
  summary_en?: string;
  summary_ml?: string;
  summary?: string;
  official_source_url?: string | null;
  application_start_date?: string | null;
  application_end_date?: string | null;
  exam_date?: string | null;
  is_verified?: boolean;
  category?: string;
  is_urgent?: boolean;
  published_at?: string | null;
};

export type SearchResultItem = {
  id: string;
  type: string;
  title: string;
  subtitle?: string;
  route?: string;
};

export const dashboardApiService = {
  async fetchDashboard(): Promise<DashboardPayload> {
    const res = await apiRequest<ApiSuccessEnvelope<DashboardPayload>>('/api/v1/dashboard');
    return res.data;
  },

  async fetchCurrentAffairs(params?: { q?: string; page?: number }): Promise<DashboardPayload['current_affairs']> {
    const res = await apiRequest<ApiSuccessEnvelope<DashboardPayload['current_affairs']>>('/api/v1/current-affairs', {
      query: { q: params?.q?.trim() || undefined, page: params?.page ?? 1, per_page: 20 },
    });
    return Array.isArray(res.data) ? res.data : [];
  },

  async fetchNotifications(): Promise<{
    unreadCount: number;
    items: Array<{ id: string; title: string; body: string; created_at: string; read_at: string | null }>;
  }> {
    const res = await apiRequest<
      ApiSuccessEnvelope<{
        unread_count?: number;
        notifications?: Array<{ id: string; title: string; body?: string; created_at?: string; read_at?: string | null }>;
      }>
    >('/api/v1/notifications');

    return {
      unreadCount: res.data.unread_count ?? 0,
      items: (res.data.notifications ?? []).map((n) => ({
        id: n.id,
        title: n.title,
        body: n.body ?? '',
        created_at: n.created_at ?? '',
        read_at: n.read_at ?? null,
      })),
    };
  },

  async markAllNotificationsRead(): Promise<void> {
    await apiRequest<ApiSuccessEnvelope<unknown>>('/api/v1/notifications/read-all', {
      method: 'POST',
    });
  },

  async fetchPscAlerts(page = 1): Promise<PscAlertItem[]> {
    const res = await apiRequest<ApiSuccessEnvelope<{ alerts?: PscAlertItem[] } | PscAlertItem[]>>(
      '/api/v1/psc-alerts',
      { query: { page, per_page: 20 } },
    );
    return Array.isArray(res.data) ? res.data : res.data.alerts ?? [];
  },

  async fetchPscAlertDetail(alertId: string): Promise<PscAlertItem> {
    const res = await apiRequest<ApiSuccessEnvelope<PscAlertItem>>(`/api/v1/psc-alerts/${alertId}`);
    return res.data;
  },

  async explainPscAlert(
    alertId: string,
    question: string,
  ): Promise<{
    alert_id: string;
    notification_no?: string | null;
    title: string;
    unannounced_date: boolean;
    answer: string;
    answer_en: string;
    answer_ml: string;
    citation: string;
    official_source_url?: string | null;
  }> {
    const res = await apiRequest<
      ApiSuccessEnvelope<{
        alert_id: string;
        notification_no?: string | null;
        title: string;
        unannounced_date: boolean;
        answer: string;
        answer_en: string;
        answer_ml: string;
        citation: string;
        official_source_url?: string | null;
      }>
    >('/api/v1/ai/explain-notification', {
      method: 'POST',
      body: { alert_id: alertId, question: question.trim() },
    });
    return res.data;
  },

  async searchGlobal(query: string): Promise<SearchResultItem[]> {
    const trimmed = query.trim();
    if (!trimmed) return [];
    const res = await apiRequest<
      ApiSuccessEnvelope<{
        results?: SearchResultItem[];
        examinations?: Array<{ id: string; name_en?: string; name_ml?: string; short_code?: string }>;
        questions?: Array<{ id: string; body?: string; topic_name?: string }>;
        study_materials?: Array<{ id: string; title_en?: string; title_ml?: string; type?: string }>;
      }>
    >('/api/v1/search', { query: { q: trimmed } });

    if (Array.isArray(res.data.results)) {
      return res.data.results;
    }

    const combined: SearchResultItem[] = [];
    for (const exam of res.data.examinations ?? []) {
      combined.push({
        id: exam.id,
        type: 'EXAM',
        title: exam.name_en ?? exam.name_ml ?? exam.short_code ?? 'Examination',
        subtitle: exam.short_code ?? 'Examination',
        route: '/D7',
      });
    }
    for (const q of res.data.questions ?? []) {
      combined.push({
        id: q.id,
        type: 'QUESTION',
        title: q.body ?? 'Question',
        subtitle: q.topic_name ?? 'Question Bank',
        route: '/F5',
      });
    }
    for (const mat of res.data.study_materials ?? []) {
      combined.push({
        id: mat.id,
        type: 'MATERIAL',
        title: mat.title_en ?? mat.title_ml ?? 'Study Material',
        subtitle: mat.type ?? 'Study Material',
        route: '/J1',
      });
    }
    return combined;
  },
};
