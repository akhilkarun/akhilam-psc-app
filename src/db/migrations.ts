import type { DatabaseAdapter } from './types';

type Migration = {
  version: number;
  name: string;
  statements: readonly string[];
};

const MIGRATIONS: readonly Migration[] = [
  {
    version: 1,
    name: 'create_bootstrap_and_sync_tables',
    statements: [
      `CREATE TABLE IF NOT EXISTS app_config (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        config_key TEXT NOT NULL UNIQUE,
        config_value TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );`,
      `CREATE TABLE IF NOT EXISTS sync_metadata (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        resource_name TEXT NOT NULL UNIQUE,
        version TEXT NOT NULL,
        etag TEXT,
        record_count INTEGER NOT NULL DEFAULT 0,
        server_updated_at TEXT,
        last_synced_at TEXT,
        sync_status TEXT NOT NULL DEFAULT 'idle',
        last_error TEXT,
        updated_at TEXT NOT NULL
      );`,
      `CREATE TABLE IF NOT EXISTS bootstrap_metadata (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        schema_version TEXT NOT NULL,
        app_platform TEXT NOT NULL,
        server_time TEXT,
        last_fetched_at TEXT NOT NULL,
        last_successful_fetch_at TEXT
      );`,
    ],
  },
  {
    version: 2,
    name: 'create_reference_data_tables',
    statements: [
      `CREATE TABLE IF NOT EXISTS states (
        id TEXT PRIMARY KEY,
        name_en TEXT NOT NULL,
        name_ml TEXT NOT NULL,
        code TEXT,
        is_active INTEGER NOT NULL DEFAULT 1,
        updated_at TEXT NOT NULL
      );`,
      `CREATE TABLE IF NOT EXISTS districts (
        id TEXT PRIMARY KEY,
        state_id TEXT,
        name_en TEXT NOT NULL,
        name_ml TEXT NOT NULL,
        is_active INTEGER NOT NULL DEFAULT 1,
        updated_at TEXT NOT NULL
      );`,
      `CREATE TABLE IF NOT EXISTS qualifications (
        id TEXT PRIMARY KEY,
        name_en TEXT NOT NULL,
        name_ml TEXT NOT NULL,
        sort_order INTEGER NOT NULL DEFAULT 0,
        is_active INTEGER NOT NULL DEFAULT 1,
        updated_at TEXT NOT NULL
      );`,
      `CREATE TABLE IF NOT EXISTS exam_categories (
        id TEXT PRIMARY KEY,
        slug TEXT NOT NULL,
        level TEXT NOT NULL,
        name_en TEXT NOT NULL,
        name_ml TEXT NOT NULL,
        domain_slug TEXT NOT NULL,
        exam_count INTEGER NOT NULL DEFAULT 0,
        is_active INTEGER NOT NULL DEFAULT 1,
        updated_at TEXT NOT NULL
      );`,
      `CREATE TABLE IF NOT EXISTS examinations (
        id TEXT PRIMARY KEY,
        category_id TEXT,
        slug TEXT NOT NULL,
        name_en TEXT NOT NULL,
        name_ml TEXT NOT NULL,
        short_name TEXT,
        level TEXT,
        stage TEXT,
        questions_count INTEGER NOT NULL DEFAULT 0,
        duration_minutes INTEGER NOT NULL DEFAULT 0,
        pyq_count INTEGER NOT NULL DEFAULT 0,
        is_active INTEGER NOT NULL DEFAULT 1,
        updated_at TEXT NOT NULL
      );`,
    ],
  },
];

export async function runMigrations(db: DatabaseAdapter): Promise<void> {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      applied_at TEXT NOT NULL
    );
  `);

  const appliedRows = await db.getAllAsync<{ version: number }>(
    'SELECT version FROM schema_migrations ORDER BY version ASC;',
  );
  const appliedVersions = new Set(appliedRows.map((row) => row.version));

  for (const migration of MIGRATIONS) {
    if (appliedVersions.has(migration.version)) {
      continue;
    }

    await db.withTransactionAsync(async () => {
      for (const sql of migration.statements) {
        await db.execAsync(sql);
      }
      await db.runAsync(
        'INSERT INTO schema_migrations (version, name, applied_at) VALUES (?, ?, ?);',
        [migration.version, migration.name, new Date().toISOString()],
      );
    });
  }
}
