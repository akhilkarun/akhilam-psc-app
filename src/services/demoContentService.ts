import { DEMO_ALERTS, DEMO_QUESTIONS, DEMO_SEARCH_ITEMS } from '../data/mockContent';
import type { QuestionItem } from '../types';

/**
 * Demo-only content service separating static prototype fixtures from UI components.
 * Replace individual methods with `apiRequest` calls when backend endpoints are ready.
 */
export const demoContentService = {
  getPracticeQuestions(): readonly QuestionItem[] {
    return DEMO_QUESTIONS;
  },

  searchCatalog(query: string) {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return DEMO_SEARCH_ITEMS;
    return DEMO_SEARCH_ITEMS.filter((entry) =>
      `${entry.kind} ${entry.title} ${entry.subtitle}`.toLowerCase().includes(normalized),
    );
  },

  getAlerts() {
    return DEMO_ALERTS;
  },
};
