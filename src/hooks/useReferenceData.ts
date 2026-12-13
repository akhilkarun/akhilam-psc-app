import { useCallback, useEffect, useState } from 'react';
import { getDatabase } from '../db/database';
import {
  getDistricts,
  getExamCategories,
  getExaminations,
  getQualifications,
  getStates,
  replaceExaminations,
  type ReferenceDistrictRecord,
  type ReferenceExamCategoryRecord,
  type ReferenceExaminationRecord,
  type ReferenceQualificationRecord,
  type ReferenceStateRecord,
} from '../db/repositories/referenceDataRepository';
import { apiRequest } from '../services/apiClient';
import type { ApiSuccessEnvelope } from '../types';

type ReferenceBundle = {
  states: ReferenceStateRecord[];
  districts: ReferenceDistrictRecord[];
  qualifications: ReferenceQualificationRecord[];
  examCategories: ReferenceExamCategoryRecord[];
  examinations: ReferenceExaminationRecord[];
};

export function useReferenceData() {
  const [data, setData] = useState<ReferenceBundle>({
    states: [],
    districts: [],
    qualifications: [],
    examCategories: [],
    examinations: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const db = await getDatabase();
      let [states, districts, qualifications, examCategories, examinations] = await Promise.all([
        getStates(db),
        getDistricts(db),
        getQualifications(db),
        getExamCategories(db),
        getExaminations(db),
      ]);

      if (states.length === 0) {
        const res = await apiRequest<ApiSuccessEnvelope<ReferenceStateRecord[] | { states: ReferenceStateRecord[] }>>(
          '/api/v1/locations/states',
          { auth: false },
        );
        states = Array.isArray(res.data) ? res.data : res.data.states ?? [];
      }

      if (districts.length === 0) {
        const res = await apiRequest<
          ApiSuccessEnvelope<ReferenceDistrictRecord[] | { districts: ReferenceDistrictRecord[] }>
        >('/api/v1/locations/districts', { auth: false });
        districts = Array.isArray(res.data) ? res.data : res.data.districts ?? [];
      }

      if (qualifications.length === 0) {
        const res = await apiRequest<
          ApiSuccessEnvelope<ReferenceQualificationRecord[] | { qualifications: ReferenceQualificationRecord[] }>
        >('/api/v1/meta/qualifications', { auth: false });
        qualifications = Array.isArray(res.data) ? res.data : res.data.qualifications ?? [];
      }

      if (examCategories.length === 0) {
        const res = await apiRequest<
          ApiSuccessEnvelope<ReferenceExamCategoryRecord[] | { categories: ReferenceExamCategoryRecord[] }>
        >('/api/v1/exam-categories', { auth: false });
        examCategories = Array.isArray(res.data) ? res.data : res.data.categories ?? [];
      }

      if (examinations.length === 0 || examinations.every((e) => !e.category_id)) {
        const res = await apiRequest<
          ApiSuccessEnvelope<{ examinations?: ReferenceExaminationRecord[] } | ReferenceExaminationRecord[]>
        >('/api/v1/examinations', { auth: false });
        const rawList = Array.isArray(res.data) ? res.data : res.data.examinations ?? [];
        if (rawList.length > 0) {
          await replaceExaminations(db, rawList);
          examinations = await getExaminations(db);
        }
      }

      setData({ states, districts, qualifications, examCategories, examinations });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load reference data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load().catch(() => undefined);
  }, [load]);

  return { ...data, loading, error, reload: load };
}
