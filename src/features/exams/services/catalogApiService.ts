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

export type SyllabusTopic = {
  id: string;
  name_en: string;
  name_ml?: string | null;
  weightage?: number | null;
};

export type SyllabusChapter = {
  id: string;
  name_en: string;
  name_ml?: string | null;
  topics?: SyllabusTopic[];
};

export type SyllabusSubject = {
  id: string;
  name_en: string;
  name_ml?: string | null;
  paper_no?: number;
  question_count?: number;
  weightage?: number | null;
  chapters?: SyllabusChapter[];
};

export type ExamSyllabusPayload = {
  examination_id: string;
  examination?: {
    id: string;
    short_code?: string | null;
    name_en: string;
    name_ml?: string | null;
  } | null;
  applicable: boolean;
  version?: string | number | null;
  effective_from?: string | null;
  summary_en?: string | null;
  summary_ml?: string | null;
  syllabus_pdf_available: boolean;
  syllabus_pdf_url?: string | null;
  pattern?: {
    total_questions: number;
    duration_minutes: number;
    marks_per_question: number;
    negative_ratio: number;
    sections?: Array<{ subject?: string; name?: string; marks?: number; questions?: number }>;
  } | null;
  subjects: SyllabusSubject[];
};

export type PyqPdfInfo = {
  available: boolean;
  file_name?: string | null;
  file_type?: string | null;
  size_bytes?: number | null;
  uploaded_at?: string | null;
  view_url?: string | null;
};

export type PyqAnswerKeyInfo = PyqPdfInfo & {
  verification_status?: 'not_available' | 'uploaded' | 'pending_verification' | 'officially_verified' | string;
  reference?: string | null;
  source_url?: string | null;
};

export type PyqPaperSummary = {
  id: string;
  title_en: string;
  title_ml?: string | null;
  year: number;
  exam_date?: string | null;
  paper_code?: string | null;
  creation_mode?: 'question_bank' | 'pdf' | 'hybrid' | string;
  is_official_kpsc?: boolean;
  duration_minutes?: number | null;
  instructions?: string | null;
  answer_key_status: string;
  total_questions: number;
  examination?: { id: string; short_code?: string | null; name_en: string; name_ml?: string | null } | null;
  question_paper?: PyqPdfInfo | null;
  answer_key?: PyqAnswerKeyInfo | null;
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

export type ExaminationDetail = {
  id: string;
  slug: string;
  short_code?: string | null;
  name_en: string;
  name_ml?: string | null;
  department?: string | null;
  category?: { id: string; name_en: string; name_ml?: string | null } | null;
  pattern: {
    total_questions: number;
    duration_minutes: number;
    marks_per_question: number;
    negative_ratio: number;
    sections?: Array<{ subject?: string; name?: string; marks?: number; questions?: number }>;
  };
  counts?: { pyq_papers: number; mocks: number; notes: number };
  syllabus_pdf_available?: boolean;
  user?: { enrolled: boolean } | null;
};

export type TopicDetail = {
  id: string;
  slug: string;
  name_en: string;
  name_ml?: string | null;
  subject_id: string;
  chapter_id: string;
  mastery: { pct: number; confidence: string; status: string };
  counts: {
    questions: number;
    attempted: number;
    bookmarked: number;
    difficult: number;
    notes: number;
    audio_tracks: number;
  };
};

export type SubjectDetail = {
  id: string;
  slug: string;
  name_en: string;
  name_ml?: string | null;
  icon_url?: string | null;
  chapter_count: number;
  topic_count: number;
  question_count: number;
  chapters: Array<{
    id: string;
    slug: string;
    sort_order: number;
    name_en: string;
    name_ml?: string | null;
    textbook_ref?: string | null;
    topic_count: number;
    question_count: number;
    topics: Array<{
      id: string;
      slug: string;
      name_en: string;
      name_ml?: string | null;
      question_count: number;
      notes_count: number;
      mastery_pct: number;
    }>;
  }>;
};

export const catalogApiService = {
  async fetchSubjectDetail(subjectId: string): Promise<SubjectDetail> {
    const res = await apiRequest<ApiSuccessEnvelope<SubjectDetail>>(
      `/api/v1/subjects/${subjectId}`,
    );
    return res.data;
  },

  async fetchExaminationDetail(examId: string): Promise<ExaminationDetail> {
    const res = await apiRequest<ApiSuccessEnvelope<ExaminationDetail>>(`/api/v1/examinations/${examId}`);
    return res.data;
  },

  async fetchTopicDetail(topicId: string): Promise<TopicDetail> {
    const res = await apiRequest<ApiSuccessEnvelope<TopicDetail>>(`/api/v1/topics/${topicId}`);
    return res.data;
  },

  async fetchSubjects(examId?: string): Promise<SubjectItem[]> {
    const res = await apiRequest<ApiSuccessEnvelope<{ subjects?: SubjectItem[] } | SubjectItem[]>>(
      '/api/v1/subjects',
      { query: examId ? { exam_id: examId, depth: 'topic' } : { depth: 'topic' } },
    );
    return Array.isArray(res.data) ? res.data : res.data.subjects ?? [];
  },

  async fetchExamSyllabus(examId: string): Promise<ExamSyllabusPayload> {
    const res = await apiRequest<
      ApiSuccessEnvelope<Partial<ExamSyllabusPayload> & { syllabus?: { subjects?: SyllabusSubject[] } }>
    >(`/api/v1/examinations/${examId}/syllabus`);
    const data = res.data ?? {};
    const subjects = data.subjects ?? data.syllabus?.subjects ?? [];
    const hasPdf = Boolean(data.syllabus_pdf_available && data.syllabus_pdf_url);
    const hasSections = Boolean(data.pattern?.sections && data.pattern.sections.length > 0);
    const hasSummary = Boolean(data.summary_en?.trim() || data.summary_ml?.trim());
    return {
      examination_id: data.examination_id ?? examId,
      examination: data.examination ?? null,
      applicable: typeof data.applicable === 'boolean' ? data.applicable : subjects.length > 0 || hasPdf || hasSections || hasSummary,
      version: data.version ?? null,
      effective_from: data.effective_from ?? null,
      summary_en: data.summary_en ?? null,
      summary_ml: data.summary_ml ?? null,
      syllabus_pdf_available: hasPdf,
      syllabus_pdf_url: data.syllabus_pdf_url ?? null,
      pattern: data.pattern ?? null,
      subjects,
    };
  },

  async fetchSyllabus(examId: string): Promise<SyllabusSubject[]> {
    const payload = await catalogApiService.fetchExamSyllabus(examId);
    return payload.subjects;
  },

  async fetchTopicQuestionsPage(
    topicId: string,
    page = 1,
    perPage = 20,
  ): Promise<{
    items: ApiQuestion[];
    meta: { current_page: number; last_page: number; total: number };
  }> {
    const res = await apiRequest<ApiSuccessEnvelope<ApiQuestion[]>>(
      `/api/v1/topics/${topicId}/questions`,
      { query: { page, per_page: perPage } },
    );
    const items = Array.isArray(res.data) ? res.data : [];
    const currentPage = Number(res.meta?.current_page ?? res.meta?.pagination?.current_page ?? page);
    const lastPage = Number(res.meta?.last_page ?? res.meta?.pagination?.last_page ?? currentPage);
    const total = Number(res.meta?.total ?? res.meta?.pagination?.total ?? items.length);
    return {
      items,
      meta: {
        current_page: Number.isFinite(currentPage) && currentPage >= 1 ? currentPage : page,
        last_page: Number.isFinite(lastPage) && lastPage >= 1 ? lastPage : currentPage,
        total: Number.isFinite(total) && total >= items.length ? total : items.length,
      },
    };
  },

  async fetchTopicQuestions(topicId: string, page = 1): Promise<ApiQuestion[]> {
    const result = await catalogApiService.fetchTopicQuestionsPage(topicId, page, 20);
    return result.items;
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
