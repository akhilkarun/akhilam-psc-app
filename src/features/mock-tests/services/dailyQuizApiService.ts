import { apiRequest } from '../../../services/apiClient';
import type { ApiSuccessEnvelope } from '../../../types';

export type DailyQuizToday = {
  available: boolean;
  quiz: {
    id: string;
    quiz_date: string;
    title_en?: string | null;
    title_ml?: string | null;
    question_count: number;
    duration_sec: number;
    status: string;
  } | null;
};

export type DailyQuizLeaderboardEntry = {
  rank: number;
  user_name: string;
  score: number;
  time_taken_ms: number;
};

export const dailyQuizApiService = {
  async fetchToday(): Promise<DailyQuizToday> {
    const res = await apiRequest<ApiSuccessEnvelope<DailyQuizToday>>('/api/v1/daily-quiz/today');
    return res.data;
  },

  async fetchLeaderboard(dailyQuizId: string): Promise<DailyQuizLeaderboardEntry[]> {
    const res = await apiRequest<ApiSuccessEnvelope<{ entries?: DailyQuizLeaderboardEntry[] }>>(
      `/api/v1/daily-quiz/${dailyQuizId}/leaderboard`,
    );
    return res.data.entries ?? [];
  },
};
