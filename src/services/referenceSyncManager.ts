import {
  getSyncMetadataMap,
  upsertSyncMetadata,
} from '../db/repositories/bootstrapRepository';
import {
  type ReferenceDistrictRecord,
  type ReferenceExamCategoryRecord,
  type ReferenceExaminationRecord,
  type ReferenceQualificationRecord,
  type ReferenceStateRecord,
  replaceDistricts,
  replaceExamCategories,
  replaceExaminations,
  replaceQualifications,
  replaceStates,
} from '../db/repositories/referenceDataRepository';
import type { DatabaseAdapter } from '../db/types';
import { apiRequest } from './apiClient';
import type {
  ReferenceDataMap,
  ReferenceResourceMeta,
  ReferenceResourceName,
} from '../types/bootstrap.types';

export type ResourceSyncOutcome = {
  resource: ReferenceResourceName;
  action: 'skipped' | 'synced' | 'failed';
  count?: number;
  error?: string;
};

const REFERENCE_RESOURCES: readonly ReferenceResourceName[] = [
  'states',
  'districts',
  'qualifications',
  'exam_categories',
  'examinations',
];

function extractArrayPayload<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) {
    return payload as T[];
  }
  if (payload && typeof payload === 'object') {
    const record = payload as Record<string, unknown>;
    if (Array.isArray(record.data)) {
      return record.data as T[];
    }
    if (record.data && typeof record.data === 'object') {
      const nested = record.data as Record<string, unknown>;
      for (const key of ['items', 'records', 'states', 'districts', 'qualifications', 'categories', 'exams']) {
        if (Array.isArray(nested[key])) {
          return nested[key] as T[];
        }
      }
    }
  }
  throw new Error('INVALID_REFERENCE_PAYLOAD');
}

async function persistResourceRecords(
  db: DatabaseAdapter,
  resource: ReferenceResourceName,
  payload: unknown,
): Promise<number> {
  switch (resource) {
    case 'states':
      return replaceStates(db, extractArrayPayload<ReferenceStateRecord>(payload));
    case 'districts':
      return replaceDistricts(db, extractArrayPayload<ReferenceDistrictRecord>(payload));
    case 'qualifications':
      return replaceQualifications(db, extractArrayPayload<ReferenceQualificationRecord>(payload));
    case 'exam_categories':
      return replaceExamCategories(db, extractArrayPayload<ReferenceExamCategoryRecord>(payload));
    case 'examinations':
      return replaceExaminations(db, extractArrayPayload<ReferenceExaminationRecord>(payload));
  }
}

export async function syncReferenceData(
  db: DatabaseAdapter,
  referenceData: ReferenceDataMap,
  fetcher: (endpoint: string) => Promise<unknown> = (endpoint) => apiRequest<unknown>(endpoint),
): Promise<ResourceSyncOutcome[]> {
  const localMap = await getSyncMetadataMap(db);
  const outcomes: ResourceSyncOutcome[] = [];

  for (const resource of REFERENCE_RESOURCES) {
    const serverMeta: ReferenceResourceMeta | undefined = referenceData[resource];
    if (!serverMeta || !serverMeta.endpoint || !serverMeta.version) {
      continue;
    }

    const localMeta = localMap[resource];
    if (localMeta && localMeta.version === serverMeta.version && localMeta.sync_status === 'synced') {
      outcomes.push({ resource, action: 'skipped', count: localMeta.record_count });
      continue;
    }

    await upsertSyncMetadata(db, {
      resourceName: resource,
      version: localMeta?.version ?? serverMeta.version,
      etag: localMeta?.etag ?? null,
      recordCount: localMeta?.record_count ?? 0,
      serverUpdatedAt: serverMeta.updated_at,
      lastSyncedAt: localMeta?.last_synced_at ?? null,
      syncStatus: localMeta ? 'stale' : 'syncing',
      lastError: null,
    });

    try {
      const payload = await fetcher(serverMeta.endpoint);
      const count = await persistResourceRecords(db, resource, payload);
      const now = new Date().toISOString();

      await upsertSyncMetadata(db, {
        resourceName: resource,
        version: serverMeta.version,
        etag: null,
        recordCount: count,
        serverUpdatedAt: serverMeta.updated_at,
        lastSyncedAt: now,
        syncStatus: 'synced',
        lastError: null,
      });

      outcomes.push({ resource, action: 'synced', count });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Reference sync failed';
      await upsertSyncMetadata(db, {
        resourceName: resource,
        version: localMeta?.version ?? '',
        etag: localMeta?.etag ?? null,
        recordCount: localMeta?.record_count ?? 0,
        serverUpdatedAt: serverMeta.updated_at,
        lastSyncedAt: localMeta?.last_synced_at ?? null,
        syncStatus: 'failed',
        lastError: message,
      });
      outcomes.push({ resource, action: 'failed', error: message });
    }
  }

  return outcomes;
}
