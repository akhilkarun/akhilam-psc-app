import { apiRequest } from '../../../services/apiClient';
import type { ApiSuccessEnvelope } from '../../../types';

export type SubjectItem = {
  id: string;
  name_en: string;
  name_ml?: string | null;
  chapters_count?: number;
  chapters?: Array<{
    id: string;
    name_en: string;
    name_ml?: string | null;
    topics?: Array<{
      id: string;
      name_en: string;
      name_ml?: string | null;
      questions_count?: number;
    }>;
  }>;
};

export type SyllabusNode = {
  id: string;
  title_en: string;
  title_ml?: string | null;
  weightage?: number | null;
  children?: SyllabusNode[];
};

export type PyqPaperSummary = {
  id: string;
  title_en: string;
  title_ml?: string | null;
  year: number;
  exam_date?: string | null;
  paper_code?: string | null;
  answer_key_status: string;
  total_questions: number;
  examination?: { id: string; short_code?: string | null; name_en: string; name_ml?: string | null } | null;
};

export type ApiQuestion = {
  uuid: string;
  question_type: string;
  difficulty?: number;
  correct_key?: string;
  translations: Record<string, { body?: string; items?: unknown }>;
  options: Array<{ key: string; texts: Record<string, string> }>;
  explanations?: Array<{ lang: string; kind: string; body: string }>;
};

export const catalogApiService = {
  async fetchSubjects(examId?: string): Promise<SubjectItem[]> {
    const res = await apiRequest<ApiSuccessEnvelope<{ subjects?: SubjectItem[] } | SubjectItem[]>>(
      '/api/v1/subjects',
      { query: examId ? { exam_id: examId, include: 'chapters,topics' } : { include: 'chapters,topics' } },
    );
    return Array.isArray(res.data) ? res.data : res.data.subjects ?? [];
  },

  async fetchSyllabus(examId: string): Promise<SyllabusNode[]> {
    const res = await apiRequest<ApiSuccessEnvelope<{ syllabus?: SyllabusNode[]; nodes?: SyllabusNode[] } | SyllabusNode[]>>(
      `/api/v1/examinations/${examId}/syllabus`,
    );
    if (Array.isArray(res.data)) return res.data;
    return res.data.syllabus ?? res.data.nodes ?? [];
  },

  async fetchTopicQuestions(topicId: string, page = 1): Promise<ApiQuestion[]> {
    const res = await apiRequest<ApiSuccessEnvelope<ApiQuestion[]>>(
      `/api/v1/topics/${topicId}/questions`,
      { query: { page, per_page: 20 } },
    );
    return Array.isArray(res.data) ? res.data : [];
  },

  async fetchExamQuestions(examId: string, page = 1): Promise<ApiQuestion[]> {
    const res = await apiRequest<ApiSuccessEnvelope<{ questions?: ApiQuestion[] } | ApiQuestion[]>>(
      `/api/v1/examinations/${examId}/questions`,
      { query: { page, per_page: 20 } },
    );
    return Array.isArray(res.data) ? res.data : res.data.questions ?? [];
  },

  async fetchPyqPapers(params?: { q?: string; year?: number; page?: number }): Promise<PyqPaperSummary[]> {
    const res = await apiRequest<ApiSuccessEnvelope<PyqPaperSummary[]>>('/api/v1/pyq/papers', {
      query: {
        q: params?.q?.trim() || undefined,
        year: params?.year,
        page: params?.page ?? 1,
        per_page: 20,
      },
    });
    return Array.isArray(res.data) ? res.data : [];
  },

  async fetchPyqPaperDetail(paperId: string): Promise<PyqPaperSummary & { questions: ApiQuestion[] }> {
    const res = await apiRequest<ApiSuccessEnvelope<PyqPaperSummary & { questions: ApiQuestion[] }>>(
      `/api/v1/pyq/papers/${paperId}`,
    );
    return res.data;
  },

  async reportQuestion(questionUuid: string, reason: 'wrong_answer' | 'typo' | 'translation' | 'duplicate' | 'outdated' | 'other', details?: string): Promise<string> {
    const res = await apiRequest<ApiSuccessEnvelope<unknown>>(`/api/v1/questions/${questionUuid}/reports`, {
      method: 'POST',
      body: { reason, ...(details ? { details } : {}) },
    });
    return res.message;
  },
};
