import type { ReferenceExaminationRecord } from '../../../db/repositories/referenceDataRepository';
import { apiRequest } from '../../../services/apiClient';
import { useAppStore } from '../../../store/appStore';
import { useAuthStore } from '../../../stores/authStore';
import type { ApiError, ApiSuccessEnvelope } from '../../../types';

export type MeProfileResponse = {
  id: string;
  name?: string | null;
  onboarding_completed: boolean;
  daily_goal_minutes?: number;
  district_detail?: { id: string; code?: string; name_en: string; name_ml?: string | null } | null;
  primary_exam_domain?: {
    id: string;
    slug: string;
    code: string;
    name_en: string;
    name_ml?: string | null;
  } | null;
  selected_exam_domains?: ExamDomainItem[];
  onboarding_progress?: {
    account_created: boolean;
    domains_selected: boolean;
    category_selected: boolean;
    target_exams_selected: boolean;
    goals_completed: boolean;
    completed_steps: string[];
    current_step: string;
    onboarding_completed: boolean;
  };
  primary_exam_category?: {
    id: string;
    slug: string;
    level: string;
    name_en: string;
    name_ml?: string | null;
    domain_slug?: string | null;
  } | null;
  primary_exam?: {
    id: string;
    slug: string;
    short_code?: string | null;
    name_en: string;
    name_ml?: string | null;
  } | null;
  target_exams_detail?: Array<{
    id: string;
    slug: string;
    short_code?: string | null;
    name_en: string;
    name_ml?: string | null;
    is_primary?: boolean;
  }>;
};

export type ExamDomainItem = {
  id: string;
  slug: string;
  code: string;
  authority_acronym?: string | null;
  launch_status: string;
  name_en: string;
  name_ml?: string | null;
};

export const onboardingApiService = {
  async fetchMe(): Promise<MeProfileResponse> {
    const res = await apiRequest<ApiSuccessEnvelope<MeProfileResponse>>('/api/v1/me');
    return res.data;
  },

  async fetchExamDomains(): Promise<ExamDomainItem[]> {
    const res = await apiRequest<ApiSuccessEnvelope<{ domains?: ExamDomainItem[] }>>(
      '/api/v1/examinations',
      { auth: false },
    );
    return res.data.domains ?? [];
  },

  async fetchExaminations(params?: { domain?: string }): Promise<ReferenceExaminationRecord[]> {
    const res = await apiRequest<
      ApiSuccessEnvelope<{ examinations?: ReferenceExaminationRecord[] }>
    >('/api/v1/examinations', {
      auth: false,
      query: params?.domain ? { domain: params.domain } : undefined,
    });
    return res.data.examinations ?? [];
  },

  async saveExamDomains(params: {
    domainIds: readonly string[];
    primaryDomainId?: string;
    fallbackCategoryId?: string;
  }): Promise<void> {
    try {
      await apiRequest<ApiSuccessEnvelope<unknown>>('/api/v1/me/preferences/exam-domains', {
        method: 'PUT',
        body: {
          domain_ids: [...params.domainIds],
          ...(params.primaryDomainId ? { primary_domain_id: params.primaryDomainId } : {}),
        },
      });
    } catch (err) {
      const apiErr = err as ApiError;
      if (apiErr.status === 404 && params.fallbackCategoryId) {
        await this.saveMainExamCategory(params.fallbackCategoryId);
        return;
      }
      throw err;
    }
  },

  async saveMainExamCategory(examCategoryId: string): Promise<void> {
    await apiRequest<ApiSuccessEnvelope<unknown>>('/api/v1/me/preferences/main-exam-category', {
      method: 'PUT',
      body: { exam_category_id: examCategoryId },
    });
  },

  async syncExamTargets(params: {
    categoryId?: string;
    examIds: readonly string[];
    primaryExamId?: string;
  }): Promise<void> {
    await apiRequest<ApiSuccessEnvelope<unknown>>('/api/v1/me/exam-targets', {
      method: 'PUT',
      body: {
        ...(params.categoryId ? { category_id: params.categoryId } : {}),
        exam_ids: [...params.examIds],
        ...(params.primaryExamId ? { primary_exam_id: params.primaryExamId } : {}),
      },
    });
  },

  async saveLearningGoals(params: {
    districtId?: string;
    dailyGoalMinutes: number;
    primaryExamId?: string;
    onboardingCompleted?: boolean;
  }): Promise<void> {
    const locale = useAppStore.getState().language === 'ml' ? 'ml' : 'en';
    await apiRequest<ApiSuccessEnvelope<unknown>>('/api/v1/me/learning-goals', {
      method: 'PUT',
      body: {
        ...(params.districtId ? { district_id: params.districtId } : {}),
        daily_goal_minutes: params.dailyGoalMinutes,
        ...(params.primaryExamId ? { primary_exam_id: params.primaryExamId } : {}),
        preferred_locale: locale,
        onboarding_completed: params.onboardingCompleted ?? true,
      },
    });

    if (params.onboardingCompleted !== false) {
      useAuthStore.getState().updateUser({ onboarding_completed: true });
      useAppStore.getState().completeOnboarding();
    }
  },
};
