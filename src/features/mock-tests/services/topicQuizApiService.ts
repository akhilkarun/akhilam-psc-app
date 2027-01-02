import { apiRequest } from '../../../services/apiClient';
import type { ApiSuccessEnvelope } from '../../../types';

export type TopicQuizQuestion = {
  question_id: number;
  uuid: string;
  position: number;
  translations: Record<string, { body?: string }>;
  options: Array<{ key: string; texts: Record<string, string> }>;
};

export type GeneratedTopicQuiz = {
  quiz_id: string;
  question_count: number;
  duration_sec: number | null;
  questions: TopicQuizQuestion[];
};

export type TopicQuizResult = {
  correct_count: number;
  wrong_count: number;
  skipped_count?: number;
  accuracy_pct?: number;
  score?: number;
};

export const topicQuizApiService = {
  async generate(params: {
    examination_id?: string;
    difficulty?: 1 | 2 | 3;
    question_count: number;
    duration_sec?: number;
  }): Promise<GeneratedTopicQuiz> {
    const res = await apiRequest<ApiSuccessEnvelope<GeneratedTopicQuiz>>('/api/v1/topic-quizzes/generate', {
      method: 'POST',
      body: params,
    });
    return res.data;
  },

  async submit(
    quizId: string,
    payload: {
      time_taken_ms: number;
      answers: Array<{ question_id: number; selected_key: string | null }>;
    },
  ): Promise<TopicQuizResult> {
    const res = await apiRequest<ApiSuccessEnvelope<TopicQuizResult>>(
      `/api/v1/topic-quizzes/${quizId}/submit`,
      {
        method: 'POST',
        idempotencyKey: `topic-submit-${quizId}`,
        body: payload,
      },
    );
    return res.data;
  },
};
