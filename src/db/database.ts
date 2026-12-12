import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';
import { runMigrations } from './migrations';
import type { DatabaseAdapter, SqlBindParam } from './types';

const DB_NAME = 'akhilam_psc.db';

let dbInstance: DatabaseAdapter | null = null;
let initPromise: Promise<DatabaseAdapter> | null = null;

function wrapExpoDatabase(db: SQLiteDatabase): DatabaseAdapter {
  return {
    execAsync: (source) => db.execAsync(source),
    runAsync: (source, params: readonly SqlBindParam[] = []) =>
      db.runAsync(source, [...params]),
    getFirstAsync: <T>(source: string, params: readonly SqlBindParam[] = []) =>
      db.getFirstAsync<T>(source, [...params]),
    getAllAsync: <T>(source: string, params: readonly SqlBindParam[] = []) =>
      db.getAllAsync<T>(source, [...params]),
    withTransactionAsync: (task) => db.withTransactionAsync(task),
  };
}

export async function getDatabase(): Promise<DatabaseAdapter> {
  if (dbInstance) {
    return dbInstance;
  }
  if (initPromise) {
    return initPromise;
  }

  initPromise = (async () => {
    const rawDb = await openDatabaseAsync(DB_NAME);
    const adapter = wrapExpoDatabase(rawDb);
    await adapter.execAsync('PRAGMA journal_mode = WAL;');
    await runMigrations(adapter);
    dbInstance = adapter;
    return adapter;
  })().finally(() => {
    initPromise = null;
  });

  return initPromise;
}
