import type { DatabaseAdapter } from '../types';

export type ReferenceStateRecord = {
  id: string;
  name_en: string;
  name_ml?: string | null;
  code?: string | null;
  is_active?: boolean;
  deleted_at?: string | null;
};

export type ReferenceDistrictRecord = {
  id: string;
  state_id?: string | null;
  name_en: string;
  name_ml?: string | null;
  is_active?: boolean;
  deleted_at?: string | null;
};

export type ReferenceQualificationRecord = {
  id: string;
  name_en: string;
  name_ml?: string | null;
  sort_order?: number;
  is_active?: boolean;
  deleted_at?: string | null;
};

export type ReferenceExamCategoryRecord = {
  id: string;
  slug: string;
  level: string;
  name_en: string;
  name_ml?: string | null;
  domain_slug?: string;
  exam_count?: number;
  is_active?: boolean;
  deleted_at?: string | null;
};

export type ReferenceExaminationRecord = {
  id: string;
  category_id?: string | null;
  category?: { id?: string | null; slug?: string | null; level?: string | null } | null;
  slug: string;
  name_en: string;
  name_ml?: string | null;
  short_name?: string | null;
  short_code?: string | null;
  level?: string | null;
  stage?: string | null;
  questions_count?: number;
  total_questions?: number;
  duration_minutes?: number;
  pyq_count?: number;
  is_active?: boolean;
  deleted_at?: string | null;
};

function isActiveRecord(record: { is_active?: boolean; deleted_at?: string | null }): boolean {
  return record.is_active !== false && !record.deleted_at;
}

export async function replaceStates(
  db: DatabaseAdapter,
  records: readonly ReferenceStateRecord[],
): Promise<number> {
  const active = records.filter(isActiveRecord);
  const now = new Date().toISOString();
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM states;');
    for (const item of active) {
      await db.runAsync(
        `INSERT INTO states (id, name_en, name_ml, code, is_active, updated_at)
         VALUES (?, ?, ?, ?, 1, ?);`,
        [String(item.id), item.name_en, item.name_ml ?? item.name_en, item.code ?? null, now],
      );
    }
  });
  return active.length;
}

export async function replaceDistricts(
  db: DatabaseAdapter,
  records: readonly ReferenceDistrictRecord[],
): Promise<number> {
  const active = records.filter(isActiveRecord);
  const now = new Date().toISOString();
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM districts;');
    for (const item of active) {
      await db.runAsync(
        `INSERT INTO districts (id, state_id, name_en, name_ml, is_active, updated_at)
         VALUES (?, ?, ?, ?, 1, ?);`,
        [
          String(item.id),
          item.state_id ? String(item.state_id) : null,
          item.name_en,
          item.name_ml ?? item.name_en,
          now,
        ],
      );
    }
  });
  return active.length;
}

export async function replaceQualifications(
  db: DatabaseAdapter,
  records: readonly ReferenceQualificationRecord[],
): Promise<number> {
  const active = records.filter(isActiveRecord);
  const now = new Date().toISOString();
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM qualifications;');
    for (const item of active) {
      await db.runAsync(
        `INSERT INTO qualifications (id, name_en, name_ml, sort_order, is_active, updated_at)
         VALUES (?, ?, ?, ?, 1, ?);`,
        [
          String(item.id),
          item.name_en,
          item.name_ml ?? item.name_en,
          item.sort_order ?? 0,
          now,
        ],
      );
    }
  });
  return active.length;
}

export async function replaceExamCategories(
  db: DatabaseAdapter,
  records: readonly ReferenceExamCategoryRecord[],
): Promise<number> {
  const active = records.filter(isActiveRecord);
  const now = new Date().toISOString();
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM exam_categories;');
    for (const item of active) {
      await db.runAsync(
        `INSERT INTO exam_categories (id, slug, level, name_en, name_ml, domain_slug, exam_count, is_active, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?);`,
        [
          String(item.id),
          item.slug,
          item.level,
          item.name_en,
          item.name_ml ?? item.name_en,
          item.domain_slug ?? 'kerala-psc',
          item.exam_count ?? 0,
          now,
        ],
      );
    }
  });
  return active.length;
}

export async function replaceExaminations(
  db: DatabaseAdapter,
  records: readonly ReferenceExaminationRecord[],
): Promise<number> {
  const active = records.filter(isActiveRecord);
  const now = new Date().toISOString();
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM examinations;');
    for (const item of active) {
      await db.runAsync(
        `INSERT INTO examinations (
           id, category_id, slug, name_en, name_ml, short_name, level, stage,
           questions_count, duration_minutes, pyq_count, is_active, updated_at
         )
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?);`,
        [
          String(item.id),
          (item.category_id ?? item.category?.id) ? String(item.category_id ?? item.category?.id) : null,
          item.slug,
          item.name_en,
          item.name_ml ?? item.name_en,
          item.short_name ?? item.short_code ?? null,
          item.level ?? item.category?.level ?? null,
          item.stage ?? null,
          item.questions_count ?? item.total_questions ?? 0,
          item.duration_minutes ?? 0,
          item.pyq_count ?? 0,
          now,
        ],
      );
    }
  });
  return active.length;
}


export async function getStates(db: DatabaseAdapter): Promise<ReferenceStateRecord[]> {
  const rows = await db.getAllAsync<{
    id: string;
    name_en: string;
    name_ml: string | null;
    code: string | null;
  }>('SELECT id, name_en, name_ml, code FROM states WHERE is_active = 1 ORDER BY name_en ASC;');
  return rows.map((r) => ({ ...r, is_active: true }));
}

export async function getDistricts(
  db: DatabaseAdapter,
  stateId?: string,
): Promise<ReferenceDistrictRecord[]> {
  const rows = stateId
    ? await db.getAllAsync<{
        id: string;
        state_id: string | null;
        name_en: string;
        name_ml: string | null;
      }>(
        'SELECT id, state_id, name_en, name_ml FROM districts WHERE is_active = 1 AND state_id = ? ORDER BY name_en ASC;',
        [stateId],
      )
    : await db.getAllAsync<{
        id: string;
        state_id: string | null;
        name_en: string;
        name_ml: string | null;
      }>('SELECT id, state_id, name_en, name_ml FROM districts WHERE is_active = 1 ORDER BY name_en ASC;');
  return rows.map((r) => ({ ...r, is_active: true }));
}

export async function getQualifications(db: DatabaseAdapter): Promise<ReferenceQualificationRecord[]> {
  const rows = await db.getAllAsync<{
    id: string;
    name_en: string;
    name_ml: string | null;
    sort_order: number;
  }>('SELECT id, name_en, name_ml, sort_order FROM qualifications WHERE is_active = 1 ORDER BY sort_order ASC, name_en ASC;');
  return rows.map((r) => ({ ...r, is_active: true }));
}

export async function getExamCategories(
  db: DatabaseAdapter,
  domainSlug?: string,
): Promise<ReferenceExamCategoryRecord[]> {
  const rows = domainSlug
    ? await db.getAllAsync<{
        id: string;
        slug: string;
        level: string;
        name_en: string;
        name_ml: string | null;
        domain_slug: string;
        exam_count: number;
      }>(
        'SELECT id, slug, level, name_en, name_ml, domain_slug, exam_count FROM exam_categories WHERE is_active = 1 AND domain_slug = ? ORDER BY name_en ASC;',
        [domainSlug],
      )
    : await db.getAllAsync<{
        id: string;
        slug: string;
        level: string;
        name_en: string;
        name_ml: string | null;
        domain_slug: string;
        exam_count: number;
      }>('SELECT id, slug, level, name_en, name_ml, domain_slug, exam_count FROM exam_categories WHERE is_active = 1 ORDER BY name_en ASC;');
  return rows.map((r) => ({ ...r, is_active: true }));
}

export async function getExaminations(
  db: DatabaseAdapter,
  categoryId?: string,
): Promise<ReferenceExaminationRecord[]> {
  const rows = categoryId
    ? await db.getAllAsync<{
        id: string;
        category_id: string | null;
        slug: string;
        name_en: string;
        name_ml: string | null;
        short_name: string | null;
        level: string | null;
        stage: string | null;
        questions_count: number;
        duration_minutes: number;
        pyq_count: number;
      }>(
        'SELECT id, category_id, slug, name_en, name_ml, short_name, level, stage, questions_count, duration_minutes, pyq_count FROM examinations WHERE is_active = 1 AND category_id = ? ORDER BY name_en ASC;',
        [categoryId],
      )
    : await db.getAllAsync<{
        id: string;
        category_id: string | null;
        slug: string;
        name_en: string;
        name_ml: string | null;
        short_name: string | null;
        level: string | null;
        stage: string | null;
        questions_count: number;
        duration_minutes: number;
        pyq_count: number;
      }>(
        'SELECT id, category_id, slug, name_en, name_ml, short_name, level, stage, questions_count, duration_minutes, pyq_count FROM examinations WHERE is_active = 1 ORDER BY name_en ASC;',
      );
  return rows.map((r) => ({ ...r, is_active: true }));
}
