import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getSyncMetadataMap,
  loadCachedBootstrapSnapshot,
  saveBootstrapSnapshot,
} from '../db/repositories/bootstrapRepository';
import { runMigrations } from '../db/migrations';
import type { DatabaseAdapter, SqlBindParam } from '../db/types';
import { normalizeApiError } from '../services/apiClient';
import { syncReferenceData } from '../services/referenceSyncManager';
import { resolveBootstrapLanguage } from '../utils/localization';
import { featureConfig, useFeatureConfigStore } from '../stores/featureConfigStore';
import {
  type BootstrapApiResponse,
  validateBootstrapResponse,
} from '../types/bootstrap.types';
import { compareSemver, evaluateAppVersion } from '../utils/semver';

function createLiveSampleBootstrap(): BootstrapApiResponse {
  return {
    success: true,
    message: 'Bootstrap configuration retrieved',
    data: {
      app: {
        platform: 'android',
        version: {
          latest: '1.0.0',
          minimum_supported: '1.0.0',
          client: null,
          outdated: false,
          force_update: false,
          recommended_update: false,
          store_url: null,
        },
      },
      maintenance: {
        enabled: false,
        message: {
          en: 'Scheduled maintenance is in progress.',
          ml: 'സിസ്റ്റം പരിപാലനം നടക്കുകയാണ്.',
        },
      },
      announcements: { en: null, ml: null },
      localization: { default: 'ml', supported: ['ml', 'en'], fallback: 'en' },
      legal: { terms_version: '2026-11-01', privacy_version: '2026-11-01' },
      features: {
        google_login: true,
        password_login: true,
        ai: false,
        community: false,
        daily_quiz: true,
        offline_sync: true,
      },
      config: {
        otp_length: 6,
        otp_resend_seconds: 30,
        max_target_exams: 5,
        config_version: 1,
        cdn_hosts: [],
      },
      exam_domains: [
        {
          id: '699ecb40-390d-48db-aa55-1b096d284fb1',
          slug: 'kerala-psc',
          code: 'KPSC',
          name_en: 'Kerala PSC',
          name_ml: 'കേരള പി.എസ്.സി',
          launch_status: 'live',
          exam_count: 15,
        },
      ],
      exam_categories: [],
      reference_data: {
        states: {
          version: 'v1-states-1',
          count: 1,
          updated_at: '2026-12-11T15:57:28+00:00',
          endpoint: '/api/v1/locations/states',
        },
        districts: {
          version: 'v1-districts-1',
          count: 1,
          updated_at: '2026-12-11T15:57:28+00:00',
          endpoint: '/api/v1/locations/districts',
        },
      },
      content_versions: {
        taxonomy: {
          version: 'v1-tax-1',
          count: 59,
          updated_at: '2026-12-11T15:57:41+00:00',
          endpoint: '/api/v1/subjects',
        },
      },
    },
    meta: {
      request_id: 'req_01m9mb0mame4g0q5v09tydnkwj',
      schema_version: '1',
    },
  };
}

/**
 * Minimal in-memory DatabaseAdapter simulating SQLite tables & transactions for unit tests.
 */
function createInMemoryAdapter(): DatabaseAdapter {
  const tables = new Map<string, Record<string, unknown>[]>();
  tables.set('schema_migrations', []);
  tables.set('app_config', []);
  tables.set('sync_metadata', []);
  tables.set('bootstrap_metadata', []);
  tables.set('states', []);
  tables.set('districts', []);
  tables.set('qualifications', []);
  tables.set('exam_categories', []);
  tables.set('examinations', []);

  let autoId = 1;
  let snapshot: Map<string, Record<string, unknown>[]> | null = null;

  const cloneTables = () => {
    const copy = new Map<string, Record<string, unknown>[]>();
    for (const [k, rows] of tables.entries()) {
      copy.set(k, rows.map((r) => ({ ...r })));
    }
    return copy;
  };

  return {
    async execAsync() {
      // Schema DDL no-op in memory
    },
    async withTransactionAsync(task) {
      snapshot = cloneTables();
      try {
        await task();
        snapshot = null;
      } catch (err) {
        if (snapshot) {
          tables.clear();
          for (const [k, rows] of snapshot.entries()) {
            tables.set(k, rows);
          }
          snapshot = null;
        }
        throw err;
      }
    },
    async runAsync(source: string, params: readonly SqlBindParam[] = []) {
      const sql = source.trim();
      if (sql.startsWith('INSERT INTO schema_migrations')) {
        tables.get('schema_migrations')!.push({
          version: params[0],
          name: params[1],
          applied_at: params[2],
        });
        return { changes: 1, lastInsertRowId: autoId++ };
      }
      if (sql.startsWith('INSERT INTO app_config')) {
        const rows = tables.get('app_config')!;
        const existing = rows.find((r) => r.config_key === params[0]);
        if (existing) {
          existing.config_value = params[1];
          existing.updated_at = params[2];
        } else {
          rows.push({
            id: autoId++,
            config_key: params[0],
            config_value: params[1],
            updated_at: params[2],
          });
        }
        return { changes: 1, lastInsertRowId: autoId };
      }
      if (sql.startsWith('INSERT INTO bootstrap_metadata')) {
        const rows = tables.get('bootstrap_metadata')!;
        const row = {
          id: 1,
          schema_version: params[0],
          app_platform: params[1],
          server_time: params[2],
          last_fetched_at: params[3],
          last_successful_fetch_at: params[4],
        };
        if (rows.length > 0) rows[0] = row;
        else rows.push(row);
        return { changes: 1, lastInsertRowId: 1 };
      }
      if (sql.startsWith('INSERT INTO sync_metadata')) {
        const rows = tables.get('sync_metadata')!;
        const existing = rows.find((r) => r.resource_name === params[0]);
        const row = {
          id: existing ? existing.id : autoId++,
          resource_name: params[0],
          version: params[1],
          etag: params[2],
          record_count: params[3],
          server_updated_at: params[4],
          last_synced_at: params[5],
          sync_status: params[6],
          last_error: params[7],
          updated_at: params[8],
        };
        if (existing) Object.assign(existing, row);
        else rows.push(row);
        return { changes: 1, lastInsertRowId: Number(row.id) };
      }
      if (sql.startsWith('DELETE FROM states')) {
        tables.set('states', []);
        return { changes: 1, lastInsertRowId: 0 };
      }
      if (sql.startsWith('INSERT INTO states')) {
        tables.get('states')!.push({
          id: params[0],
          name_en: params[1],
          name_ml: params[2],
          code: params[3],
          is_active: 1,
          updated_at: params[4],
        });
        return { changes: 1, lastInsertRowId: autoId++ };
      }
      if (sql.startsWith('DELETE FROM districts')) {
        tables.set('districts', []);
        return { changes: 1, lastInsertRowId: 0 };
      }
      if (sql.startsWith('INSERT INTO districts')) {
        tables.get('districts')!.push({
          id: params[0],
          state_id: params[1],
          name_en: params[2],
          name_ml: params[3],
          is_active: 1,
          updated_at: params[4],
        });
        return { changes: 1, lastInsertRowId: autoId++ };
      }
      return { changes: 0, lastInsertRowId: 0 };
    },
    async getFirstAsync<T>(source: string, params: readonly SqlBindParam[] = []) {
      const sql = source.trim();
      if (sql.includes('FROM app_config')) {
        const row = tables.get('app_config')!.find((r) => r.config_key === params[0]);
        return (row ?? null) as T | null;
      }
      if (sql.includes('FROM bootstrap_metadata')) {
        return (tables.get('bootstrap_metadata')![0] ?? null) as T | null;
      }
      return null;
    },
    async getAllAsync<T>(source: string) {
      const sql = source.trim();
      if (sql.includes('FROM schema_migrations')) {
        return tables.get('schema_migrations')! as T[];
      }
      if (sql.includes('FROM sync_metadata')) {
        return tables.get('sync_metadata')! as T[];
      }
      if (sql.includes('FROM states')) {
        return tables.get('states')! as T[];
      }
      if (sql.includes('FROM districts')) {
        return tables.get('districts')! as T[];
      }
      return [];
    },
  };
}

test('API validation accepts live bootstrap payload and rejects invalid/unsupported payloads', () => {
  const valid = createLiveSampleBootstrap();
  assert.equal(validateBootstrapResponse(valid).meta.schema_version, '1');

  assert.throws(() => validateBootstrapResponse(null), /INVALID_BOOTSTRAP_PAYLOAD/);
  assert.throws(
    () => validateBootstrapResponse({ ...valid, meta: { request_id: 'r', schema_version: '99' } }),
    /UNSUPPORTED_SCHEMA_VERSION/,
  );
  assert.throws(
    () => validateBootstrapResponse({ ...valid, data: {} }),
    /MISSING_BOOTSTRAP_FIELDS/,
  );
});

test('API error normalizer handles timeout, HTTP 401/429/500, and invalid JSON', () => {
  const abortErr = new Error('aborted');
  abortErr.name = 'AbortError';
  assert.equal(normalizeApiError(abortErr).code, 'REQUEST_TIMEOUT');
  assert.equal(normalizeApiError(new Error('HTTP 401'), 401).code, 'UNAUTHORIZED');
  assert.equal(normalizeApiError(new Error('HTTP 429'), 429).code, 'RATE_LIMITED');
  assert.equal(normalizeApiError(new Error('HTTP 500'), 500).code, 'SERVER_ERROR');
  assert.equal(normalizeApiError(new Error('INVALID_JSON'), 200).code, 'INVALID_JSON');
});

test('SQLite migrations, transactional persistence, and rollback work', async () => {
  const db = createInMemoryAdapter();
  await runMigrations(db);
  const migrations = await db.getAllAsync<{ version: number }>('SELECT version FROM schema_migrations');
  assert.equal(migrations.length, 2);

  const sample = createLiveSampleBootstrap();
  await saveBootstrapSnapshot(db, sample, 'android');
  const cached = await loadCachedBootstrapSnapshot(db);
  assert.ok(cached);
  if (!cached) throw new Error('Expected cached snapshot');
  assert.equal(cached.response.data.config.otp_length, 6);
  assert.equal(cached.metadata?.app_platform, 'android');

  // Verify transaction rollback preserves prior state
  await assert.rejects(
    db.withTransactionAsync(async () => {
      await db.runAsync('DELETE FROM states;');
      await db.runAsync('INSERT INTO states (id, name_en, name_ml, code, updated_at) VALUES (?, ?, ?, ?, ?);', [
        'kl',
        'Kerala',
        'കേരളം',
        'KL',
        'now',
      ]);
      throw new Error('SIMULATED_FAILURE');
    }),
    /SIMULATED_FAILURE/,
  );
  const statesAfterRollback = await db.getAllAsync('SELECT * FROM states');
  assert.equal(statesAfterRollback.length, 0);
});

test('Semver version checking handles up-to-date, recommended, mandatory, and invalid versions', () => {
  assert.equal(compareSemver('1.0.0', '1.0.0'), 0);
  assert.equal(compareSemver('1.2.0', '1.10.0'), -1);

  const base = createLiveSampleBootstrap().data.app.version;
  assert.equal(evaluateAppVersion('1.0.0', base).kind, 'up_to_date');
  assert.equal(
    evaluateAppVersion('1.0.0', { ...base, latest: '1.1.0', recommended_update: true }).kind,
    'recommended_update',
  );
  assert.equal(
    evaluateAppVersion('1.0.0', { ...base, minimum_supported: '1.1.0', force_update: true }).kind,
    'mandatory_update',
  );
  assert.equal(evaluateAppVersion('1.0.0', null).kind, 'unavailable');
  assert.equal(evaluateAppVersion('1.0.0', { ...base, latest: 'bad' }).kind, 'unavailable');
});

test('Feature flags store handles enabled, disabled, and missing flags safely', () => {
  useFeatureConfigStore.getState().resetFlags();
  assert.equal(featureConfig.isEnabled('daily_quiz'), false);

  useFeatureConfigStore.getState().setFlags({ daily_quiz: true, community: false });
  assert.equal(featureConfig.isEnabled('daily_quiz'), true);
  assert.equal(featureConfig.isEnabled('community'), false);
  assert.equal(featureConfig.isEnabled('ai'), false);
});

test('Localization resolution respects explicit user preference and falls back safely', () => {
  const loc = { default: 'ml', supported: ['ml', 'en'], fallback: 'en' };
  assert.equal(resolveBootstrapLanguage('ml', false, loc), 'ml');
  assert.equal(resolveBootstrapLanguage('en', true, loc), 'en');
  assert.equal(
    resolveBootstrapLanguage('ml', false, { default: 'fr', supported: ['en'], fallback: 'en' }),
    'en',
  );
});

test('Reference-data sync skips identical versions, syncs changed versions, and handles partial failures', async () => {
  const db = createInMemoryAdapter();
  await runMigrations(db);
  const sample = createLiveSampleBootstrap();

  // Initial sync: states succeeds, districts fails partially
  const firstOutcomes = await syncReferenceData(db, sample.data.reference_data, async (endpoint) => {
    if (endpoint.includes('states')) {
      return { data: [{ id: 'kl', name_en: 'Kerala', name_ml: 'കേരളം', code: 'KL' }] };
    }
    throw new Error('NETWORK_TIMEOUT');
  });

  assert.equal(firstOutcomes.find((o) => o.resource === 'states')?.action, 'synced');
  assert.equal(firstOutcomes.find((o) => o.resource === 'districts')?.action, 'failed');

  // Second sync: states has same version -> skipped; districts retries and succeeds
  const secondOutcomes = await syncReferenceData(db, sample.data.reference_data, async (endpoint) => {
    if (endpoint.includes('districts')) {
      return { data: [{ id: 'kkd', state_id: 'kl', name_en: 'Kozhikode', name_ml: 'കോഴിക്കോട്' }] };
    }
    throw new Error('SHOULD_NOT_FETCH_SKIPPED_STATES');
  });

  assert.equal(secondOutcomes.find((o) => o.resource === 'states')?.action, 'skipped');
  assert.equal(secondOutcomes.find((o) => o.resource === 'districts')?.action, 'synced');

  const meta = await getSyncMetadataMap(db);
  assert.equal(meta.states?.sync_status, 'synced');
  assert.equal(meta.districts?.sync_status, 'synced');
});
