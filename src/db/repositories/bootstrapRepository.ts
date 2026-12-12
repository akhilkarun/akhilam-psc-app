import {
  type BootstrapApiResponse,
  type BootstrapData,
  type ReferenceResourceName,
  validateBootstrapResponse,
} from '../../types/bootstrap.types';
import type {
  BootstrapMetadataRow,
  DatabaseAdapter,
  SyncMetadataRow,
  SyncStatus,
} from '../types';

const CONFIG_KEY_BOOTSTRAP = 'bootstrap_snapshot';
const CONFIG_KEY_CONTENT_VERSIONS = 'content_versions';

export type CachedBootstrapSnapshot = {
  response: BootstrapApiResponse;
  metadata: BootstrapMetadataRow | null;
};

export async function saveBootstrapSnapshot(
  db: DatabaseAdapter,
  response: BootstrapApiResponse,
  platform: string,
): Promise<void> {
  const now = new Date().toISOString();
  const payloadJson = JSON.stringify(response);
  const contentVersionsJson = JSON.stringify(response.data.content_versions ?? {});

  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT INTO app_config (config_key, config_value, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(config_key) DO UPDATE SET
         config_value = excluded.config_value,
         updated_at = excluded.updated_at;`,
      [CONFIG_KEY_BOOTSTRAP, payloadJson, now],
    );

    await db.runAsync(
      `INSERT INTO app_config (config_key, config_value, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(config_key) DO UPDATE SET
         config_value = excluded.config_value,
         updated_at = excluded.updated_at;`,
      [CONFIG_KEY_CONTENT_VERSIONS, contentVersionsJson, now],
    );

    await db.runAsync(
      `INSERT INTO bootstrap_metadata (
         id, schema_version, app_platform, server_time, last_fetched_at, last_successful_fetch_at
       )
       VALUES (1, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         schema_version = excluded.schema_version,
         app_platform = excluded.app_platform,
         server_time = excluded.server_time,
         last_fetched_at = excluded.last_fetched_at,
         last_successful_fetch_at = excluded.last_successful_fetch_at;`,
      [response.meta.schema_version, platform, null, now, now],
    );
  });
}

export async function recordBootstrapAttemptFailure(
  db: DatabaseAdapter,
  platform: string,
  schemaVersion: string,
): Promise<void> {
  const now = new Date().toISOString();
  await db.runAsync(
    `INSERT INTO bootstrap_metadata (
       id, schema_version, app_platform, server_time, last_fetched_at, last_successful_fetch_at
     )
     VALUES (1, ?, ?, NULL, ?, NULL)
     ON CONFLICT(id) DO UPDATE SET
       last_fetched_at = excluded.last_fetched_at;`,
    [schemaVersion, platform, now],
  );
}

export async function loadCachedBootstrapSnapshot(
  db: DatabaseAdapter,
): Promise<CachedBootstrapSnapshot | null> {
  const row = await db.getFirstAsync<{ config_value: string }>(
    'SELECT config_value FROM app_config WHERE config_key = ?;',
    [CONFIG_KEY_BOOTSTRAP],
  );
  if (!row) {
    return null;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(row.config_value);
  } catch {
    return null;
  }

  try {
    const response = validateBootstrapResponse(parsed);
    const metadata = await db.getFirstAsync<BootstrapMetadataRow>(
      'SELECT * FROM bootstrap_metadata WHERE id = 1;',
    );
    return { response, metadata };
  } catch {
    return null;
  }
}

export async function getSyncMetadataMap(
  db: DatabaseAdapter,
): Promise<Partial<Record<ReferenceResourceName, SyncMetadataRow>>> {
  const rows = await db.getAllAsync<SyncMetadataRow>(
    'SELECT * FROM sync_metadata;',
  );
  const map: Partial<Record<ReferenceResourceName, SyncMetadataRow>> = {};
  for (const row of rows) {
    map[row.resource_name as ReferenceResourceName] = row;
  }
  return map;
}

export async function upsertSyncMetadata(
  db: DatabaseAdapter,
  params: {
    resourceName: ReferenceResourceName;
    version: string;
    etag?: string | null;
    recordCount: number;
    serverUpdatedAt?: string | null;
    lastSyncedAt?: string | null;
    syncStatus: SyncStatus;
    lastError?: string | null;
  },
): Promise<void> {
  const now = new Date().toISOString();
  await db.runAsync(
    `INSERT INTO sync_metadata (
       resource_name, version, etag, record_count, server_updated_at,
       last_synced_at, sync_status, last_error, updated_at
     )
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(resource_name) DO UPDATE SET
       version = excluded.version,
       etag = excluded.etag,
       record_count = excluded.record_count,
       server_updated_at = excluded.server_updated_at,
       last_synced_at = excluded.last_synced_at,
       sync_status = excluded.sync_status,
       last_error = excluded.last_error,
       updated_at = excluded.updated_at;`,
    [
      params.resourceName,
      params.version,
      params.etag ?? null,
      params.recordCount,
      params.serverUpdatedAt ?? null,
      params.lastSyncedAt ?? null,
      params.syncStatus,
      params.lastError ?? null,
      now,
    ],
  );
}

export async function loadCachedContentVersions(
  db: DatabaseAdapter,
): Promise<BootstrapData['content_versions'] | null> {
  const row = await db.getFirstAsync<{ config_value: string }>(
    'SELECT config_value FROM app_config WHERE config_key = ?;',
    [CONFIG_KEY_CONTENT_VERSIONS],
  );
  if (!row) return null;
  try {
    return JSON.parse(row.config_value) as BootstrapData['content_versions'];
  } catch {
    return null;
  }
}
