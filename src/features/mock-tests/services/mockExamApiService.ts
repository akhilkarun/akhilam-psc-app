import { apiRequest } from '../../../services/apiClient';
import type { ApiSuccessEnvelope } from '../../../types';

export type MockExamSummary = {
  id: string;
  type: string;
  title_ml?: string | null;
  title_en?: string | null;
  duration_minutes: number;
  total_questions: number;
  marks_per_question: number;
  negative_ratio: number;
  is_premium: boolean;
  is_ranked: boolean;
  offline_allowed: boolean;
};

export type MockAttemptQuestion = {
  question_id: number;
  position?: number;
  section?: string | null;
  translations: Record<string, { body?: string }>;
  options: Array<{ key: string; texts: Record<string, string> }>;
};

export type StartMockAttemptResponse = {
  attempt_id: string;
  exam_version: number;
  hmac_signature: string;
  started_at: string;
  duration_minutes: number;
  questions: MockAttemptQuestion[];
};

export type MockAttemptResult = {
  attempt_id: string | null;
  exam_version: number;
  total_questions: number;
  attempted_count: number;
  correct_count: number;
  wrong_count: number;
  skipped_count: number;
  raw_score: number;
  negative_deducted: number;
  net_score: number;
  accuracy_pct: number;
  percentile: number | null;
  rank_position: number | null;
  section_breakdown: Array<{ section?: string; name?: string; accuracy_pct?: number; score?: number }>;
};

export type MockAttemptSolutionItem = MockAttemptQuestion & {
  correct_key: string | null;
  selected_key: string | null;
  is_correct: boolean | null;
  marks_awarded: number;
  explanations: Array<{ lang: string; kind: string; body: string }>;
};

export type MockAttemptHistoryItem = {
  id: string;
  status: string;
  started_at: string;
  submitted_at: string | null;
  time_taken_ms: number | null;
  mock_exam: {
    id: string;
    type: string;
    title_ml?: string | null;
    title_en?: string | null;
    duration_minutes: number;
    total_questions: number;
  } | null;
  result: {
    net_score: number;
    accuracy_pct: number;
    rank_position: number | null;
  } | null;
};

export const mockExamApiService = {
  async fetchMockExams(page = 1): Promise<MockExamSummary[]> {
    const res = await apiRequest<ApiSuccessEnvelope<MockExamSummary[]>>('/api/v1/mock-exams', {
      query: { page, per_page: 20 },
    });
    return Array.isArray(res.data) ? res.data : [];
  },

  async startAttempt(mockId: string): Promise<StartMockAttemptResponse> {
    const res = await apiRequest<ApiSuccessEnvelope<StartMockAttemptResponse>>(
      `/api/v1/mock-exams/${mockId}/start`,
      { method: 'POST' },
    );
    return res.data;
  },

  async submitAttempt(
    attemptId: string,
    payload: {
      time_taken_ms: number;
      hmac_signature?: string;
      answers: Array<{
        question_id: number;
        selected_key: string | null;
        time_spent_ms: number;
        marked_for_review: boolean;
      }>;
    },
  ): Promise<MockAttemptResult> {
    const res = await apiRequest<ApiSuccessEnvelope<MockAttemptResult>>(
      `/api/v1/mock-exam-attempts/${attemptId}/submit`,
      {
        method: 'POST',
        idempotencyKey: `mock-submit-${attemptId}`,
        body: payload,
      },
    );
    return res.data;
  },

  async fetchResult(attemptId: string): Promise<MockAttemptResult> {
    const res = await apiRequest<ApiSuccessEnvelope<MockAttemptResult>>(
      `/api/v1/mock-exam-attempts/${attemptId}/result`,
    );
    return res.data;
  },

  async fetchSolutions(attemptId: string): Promise<MockAttemptSolutionItem[]> {
    const res = await apiRequest<ApiSuccessEnvelope<{ solutions: MockAttemptSolutionItem[] }>>(
      `/api/v1/mock-exam-attempts/${attemptId}/solutions`,
    );
    return res.data.solutions ?? [];
  },

  async fetchHistory(page = 1): Promise<MockAttemptHistoryItem[]> {
    const res = await apiRequest<ApiSuccessEnvelope<MockAttemptHistoryItem[]>>(
      '/api/v1/mock-exam-attempts',
      { query: { page, per_page: 20 } },
    );
    return Array.isArray(res.data) ? res.data : [];
  },

  async fetchMockExamDetail(mockId: string): Promise<MockExamSummary> {
    const res = await apiRequest<ApiSuccessEnvelope<MockExamSummary>>(`/api/v1/mock-exams/${mockId}`);
    return res.data;
  },
};
