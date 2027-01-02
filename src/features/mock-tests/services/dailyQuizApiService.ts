import { apiRequest } from '../../../services/apiClient';
import type { ApiSuccessEnvelope } from '../../../types';

export type DailyQuizQuestion = {
  id: string;
  question_id: number;
  position: number;
  question_type: string;
  translations: Record<string, { body?: string; items_json?: unknown }>;
  options: Array<{ key: string; texts: Record<string, string> }>;
};

export type DailyQuizToday = {
  available: boolean;
  quiz: {
    id: string;
    quiz_date: string;
    track: string;
    title_en?: string | null;
    title_ml?: string | null;
    question_count: number;
    duration_sec: number;
    marks_per_question?: number;
    negative_ratio?: number;
    status: string;
    already_attempted?: boolean;
    my_score?: number | null;
    questions?: DailyQuizQuestion[];
  } | null;
};

export type DailyQuizSubmitResult = {
  score: number;
  correct_count?: number;
  wrong_count?: number;
  skipped_count?: number;
  rank?: number | null;
};

export type DailyQuizLeaderboardEntry = {
  rank: number;
  user_name?: string;
  name?: string;
  district?: string | null;
  score: number;
  time_taken_ms: number;
};

export const dailyQuizApiService = {
  async fetchToday(track = 'general'): Promise<DailyQuizToday> {
    const res = await apiRequest<ApiSuccessEnvelope<DailyQuizToday>>('/api/v1/daily-quiz/today', {
      query: { track },
    });
    return res.data;
  },

  async submit(
    dailyQuizId: string,
    payload: {
      time_taken_ms: number;
      answers: Array<{ question_id: number; selected_key: string | null; time_spent_ms: number }>;
    },
  ): Promise<DailyQuizSubmitResult> {
    const res = await apiRequest<ApiSuccessEnvelope<DailyQuizSubmitResult>>(
      `/api/v1/daily-quiz/${dailyQuizId}/submit`,
      {
        method: 'POST',
        idempotencyKey: `daily-submit-${dailyQuizId}`,
        body: payload,
      },
    );
    return res.data;
  },

  async fetchLeaderboard(dailyQuizId: string): Promise<{
    myRank?: number | null;
    entries: DailyQuizLeaderboardEntry[];
  }> {
    const res = await apiRequest<
      ApiSuccessEnvelope<{ my_rank?: number | null; entries?: DailyQuizLeaderboardEntry[] }>
    >(`/api/v1/daily-quiz/${dailyQuizId}/leaderboard`);
    return {
      myRank: res.data.my_rank ?? null,
      entries: res.data.entries ?? [],
    };
  },
};
