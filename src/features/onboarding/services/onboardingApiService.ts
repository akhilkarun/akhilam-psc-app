import { apiRequest } from '../../../services/apiClient';
import { useAppStore } from '../../../store/appStore';
import { useAuthStore } from '../../../stores/authStore';
import type { ApiSuccessEnvelope } from '../../../types';

export const onboardingApiService = {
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
    }
  },
};
