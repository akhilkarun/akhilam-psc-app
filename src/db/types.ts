export type SqlBindParam = string | number | null | boolean;

export interface DatabaseAdapter {
  execAsync(source: string): Promise<void>;
  runAsync(source: string, params?: readonly SqlBindParam[]): Promise<{ changes: number; lastInsertRowId: number }>;
  getFirstAsync<T>(source: string, params?: readonly SqlBindParam[]): Promise<T | null>;
  getAllAsync<T>(source: string, params?: readonly SqlBindParam[]): Promise<T[]>;
  withTransactionAsync(task: () => Promise<void>): Promise<void>;
}

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'stale' | 'failed';

export type SyncMetadataRow = {
  id: number;
  resource_name: string;
  version: string;
  etag: string | null;
  record_count: number;
  server_updated_at: string | null;
  last_synced_at: string | null;
  sync_status: SyncStatus;
  last_error: string | null;
  updated_at: string;
};

export type BootstrapMetadataRow = {
  id: number;
  schema_version: string;
  app_platform: string;
  server_time: string | null;
  last_fetched_at: string;
  last_successful_fetch_at: string | null;
};
