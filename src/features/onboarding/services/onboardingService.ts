import type { ExamCategoryCode } from '../../../data/onboardingExams';

export type MainTargetRequest = {
  category: ExamCategoryCode;
};

export type MainTargetResponse = {
  mode: 'demo' | 'api';
  saved: boolean;
  category: ExamCategoryCode;
};

export type ExamTargetsRequest = {
  examIds: readonly string[];
  primaryExamId: string;
};

export type ExamTargetsResponse = {
  mode: 'demo' | 'api';
  saved: boolean;
  examIds: readonly string[];
  primaryExamId: string;
};

export type LearningGoalsRequest = {
  districtId: string;
  dailyGoalMinutes: number;
  primaryExamId: string;
};

export type LearningGoalsResponse = {
  mode: 'demo' | 'api';
  saved: boolean;
};

export interface OnboardingService {
  /** POST /api/v1/onboarding/main-target */
  saveMainTarget(request: MainTargetRequest): Promise<MainTargetResponse>;
  /** PUT /api/v1/me/exam-targets */
  saveExamTargets(request: ExamTargetsRequest): Promise<ExamTargetsResponse>;
  /** PUT /api/v1/user/learning-goals */
  saveLearningGoals(request: LearningGoalsRequest): Promise<LearningGoalsResponse>;
}

/**
 * Demo-only onboarding service aligned to documented API endpoints.
 */
export const demoOnboardingService: OnboardingService = {
  async saveMainTarget(request: MainTargetRequest): Promise<MainTargetResponse> {
    return {
      mode: 'demo',
      saved: true,
      category: request.category,
    };
  },

  async saveExamTargets(request: ExamTargetsRequest): Promise<ExamTargetsResponse> {
    return {
      mode: 'demo',
      saved: true,
      examIds: request.examIds,
      primaryExamId: request.primaryExamId,
    };
  },

  async saveLearningGoals(_request: LearningGoalsRequest): Promise<LearningGoalsResponse> {
    return {
      mode: 'demo',
      saved: true,
    };
  },
};
