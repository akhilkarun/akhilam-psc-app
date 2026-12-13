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

    if (me.primary_exam_domain) {
      onboardingStore.setSelectedDomain(me.primary_exam_domain.id, me.primary_exam_domain.slug);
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
    }

    if (me.district_detail?.id) {
      onboardingStore.setSelectedDistrictId(me.district_detail.id);
    }

    if (me.daily_goal_minutes) {
      onboardingStore.setDailyGoalMinutes(me.daily_goal_minutes);
    }

    if (me.onboarding_completed) {
      useAppStore.getState().completeOnboarding();
      return '/C1' as Href;
    }

    if (me.target_exams_detail && me.target_exams_detail.length > 0) {
      return '/onboarding/goals' as Href;
    }

    if (me.primary_exam_category?.id) {
      return '/onboarding/exams' as Href;
    }

    if (onboardingStore.selectedDomainSlug) {
      return '/onboarding/main-target' as Href;
    }

    return '/onboarding/domains' as Href;
  } catch (err) {
    const apiErr = err as ApiError;
    if (apiErr.status === 401) {
      await auth.clearSession();
      return '/login' as Href;
    }

    if (auth.user?.onboarding_completed || useAppStore.getState().onboardingComplete) {
      return '/C1' as Href;
    }

    return '/onboarding/domains' as Href;
  }
}
