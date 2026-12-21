import type { Href } from 'expo-router';
import { useAppStore } from '../../../store/appStore';
import { useOnboardingStore } from '../../../store/onboardingStore';
import { useAuthStore } from '../../../stores/authStore';
import type { ApiError } from '../../../types';
import { onboardingApiService } from './onboardingApiService';

export async function resolvePostAuthRoute(): Promise<Href> {
  const auth = useAuthStore.getState();
  if (!auth.isAuthenticated) {
    return '/login' as Href;
  }

  try {
    const me = await onboardingApiService.fetchMe();
    const onboardingStore = useOnboardingStore.getState();

    auth.updateUser({
      onboarding_completed: Boolean(me.onboarding_completed),
      ...(me.name ? { name: me.name } : {}),
    });

    if (me.selected_exam_domains && me.selected_exam_domains.length > 0) {
      onboardingStore.setDomains(
        me.selected_exam_domains.map((d) => ({ id: d.id, slug: d.slug })),
        me.primary_exam_domain?.id,
      );
    } else if (me.primary_exam_domain) {
      onboardingStore.setDomains(
        [{ id: me.primary_exam_domain.id, slug: me.primary_exam_domain.slug }],
        me.primary_exam_domain.id,
      );
    } else if (me.primary_exam_category?.domain_slug) {
      onboardingStore.setSelectedDomain('', me.primary_exam_category.domain_slug);
    }

    if (me.primary_exam_category?.id) {
      onboardingStore.setSelectedCategoryId(me.primary_exam_category.id);
    }

    if (me.target_exams_detail && me.target_exams_detail.length > 0) {
      const ids = me.target_exams_detail.map((e) => e.id);
      const primary =
        me.primary_exam?.id ??
        me.target_exams_detail.find((e) => e.is_primary)?.id ??
        ids[0];
      onboardingStore.setExamSelection(ids, primary);
    } else {
      onboardingStore.setExamSelection([], '');
    }

    if (me.district_detail?.id) {
      onboardingStore.setSelectedDistrictId(me.district_detail.id);
    }

    if (me.daily_goal_minutes) {
      onboardingStore.setDailyGoalMinutes(me.daily_goal_minutes);
    }

    if (me.onboarding_progress?.completed_steps) {
      onboardingStore.setCompletedSteps(me.onboarding_progress.completed_steps);
    }

    if (me.onboarding_completed) {
      useAppStore.getState().completeOnboarding();
      return '/C1' as Href;
    }

    const hasDomains = Boolean(
      me.onboarding_progress?.domains_selected ||
        (me.selected_exam_domains && me.selected_exam_domains.length > 0) ||
        me.primary_exam_domain?.id,
    );
    const hasTargetExams = Boolean(
      me.onboarding_progress?.target_exams_selected ||
        (me.target_exams_detail && me.target_exams_detail.length > 0),
    );

    if (!hasDomains) {
      return '/onboarding/domains' as Href;
    }

    if (!hasTargetExams) {
      return '/onboarding/exams' as Href;
    }

    return '/onboarding/goals' as Href;
  } catch (err) {
    const apiErr = err as ApiError;
    if (apiErr.status === 401) {
      await auth.clearSession();
      return '/login' as Href;
    }

    if (auth.user?.onboarding_completed || useAppStore.getState().onboardingComplete) {
      return '/C1' as Href;
    }

    const onboardingStore = useOnboardingStore.getState();
    if (onboardingStore.selectedDomainIds.length === 0 && !onboardingStore.selectedDomainSlug) {
      return '/onboarding/domains' as Href;
    }
    if (onboardingStore.selectedExamIds.length === 0) {
      return '/onboarding/exams' as Href;
    }
    return '/onboarding/goals' as Href;
  }
}
