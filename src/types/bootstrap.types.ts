export type AppPlatform = 'android' | 'ios' | 'web';

export type LocalizedText = {
  en: string | null;
  ml: string | null;
};

export type AppVersionInfo = {
  latest: string;
  minimum_supported: string;
  client: string | null;
  outdated: boolean;
  force_update: boolean;
  recommended_update: boolean;
  store_url: string | null;
};

export type BootstrapAppInfo = {
  platform: string;
  version: AppVersionInfo;
};

export type MaintenanceConfig = {
  enabled: boolean;
  message: LocalizedText;
};

export type LocalizationConfig = {
  default: string;
  supported: string[];
  fallback: string;
};

export type LegalVersions = {
  terms_version: string;
  privacy_version: string;
};

export type FeatureKey =
  | 'google_login'
  | 'password_login'
  | 'ai'
  | 'community'
  | 'daily_quiz'
  | 'offline_sync'
  | 'pyq'
  | 'question_practice'
  | 'mock_exams'
  | 'topic_quizzes'
  | 'study_materials'
  | 'audiobooks'
  | 'leaderboards'
  | 'revision_system'
  | 'performance_analytics'
  | 'ai_explanations'
  | 'group_chat'
  | 'doubt_clearing'
  | 'live_tests'
  | 'live_classes'
  | 'study_plans';

export type FeatureFlags = Partial<Record<FeatureKey, boolean>> & Record<string, boolean | undefined>;

export type RemoteAppConfig = {
  otp_length: number;
  otp_resend_seconds: number;
  max_target_exams: number;
  config_version: number;
  cdn_hosts: string[];
};

export type ExamDomainItem = {
  id: string;
  slug: string;
  code: string;
  name_en: string;
  name_ml: string;
  launch_status: string;
  exam_count: number;
};

export type ExamCategoryItem = {
  id: string;
  slug: string;
  level: string;
  name_en: string;
  name_ml: string;
  domain_slug: string;
  exam_count: number;
};

export type ReferenceResourceName =
  | 'states'
  | 'districts'
  | 'qualifications'
  | 'exam_categories'
  | 'examinations';

export type ReferenceResourceMeta = {
  version: string;
  count: number;
  updated_at: string;
  endpoint: string;
};

export type ReferenceDataMap = Partial<Record<ReferenceResourceName, ReferenceResourceMeta>>;

export type ContentVersionItem = {
  version: string;
  count?: number;
  versions_by_exam?: Record<string, number>;
  updated_at: string;
  endpoint?: string;
};

export type ContentVersionsMap = {
  taxonomy?: ContentVersionItem;
  syllabus?: ContentVersionItem;
  study_materials?: ContentVersionItem;
  current_affairs?: ContentVersionItem;
} & Record<string, ContentVersionItem | undefined>;

export type BootstrapData = {
  app: BootstrapAppInfo;
  maintenance: MaintenanceConfig;
  announcements: LocalizedText;
  localization: LocalizationConfig;
  legal: LegalVersions;
  features: FeatureFlags;
  config: RemoteAppConfig;
  exam_domains: ExamDomainItem[];
  exam_categories: ExamCategoryItem[];
  reference_data: ReferenceDataMap;
  content_versions: ContentVersionsMap;
};

export type BootstrapMeta = {
  request_id: string;
  schema_version: string;
};

export type BootstrapApiResponse = {
  success: boolean;
  message: string;
  data: BootstrapData;
  meta: BootstrapMeta;
};

export const SUPPORTED_BOOTSTRAP_SCHEMA_VERSION = '1';

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

export function validateBootstrapResponse(payload: unknown): BootstrapApiResponse {
  if (!isRecord(payload)) {
    throw new Error('INVALID_BOOTSTRAP_PAYLOAD');
  }

  if (payload.success !== true || !isRecord(payload.data) || !isRecord(payload.meta)) {
    throw new Error('INVALID_BOOTSTRAP_ENVELOPE');
  }

  const { data, meta } = payload;

  if (typeof meta.schema_version !== 'string' || meta.schema_version !== SUPPORTED_BOOTSTRAP_SCHEMA_VERSION) {
    throw new Error('UNSUPPORTED_SCHEMA_VERSION');
  }

  if (
    !isRecord(data.app) ||
    !isRecord(data.app.version) ||
    !isRecord(data.maintenance) ||
    !isRecord(data.localization) ||
    !isRecord(data.features) ||
    !isRecord(data.config)
  ) {
    throw new Error('MISSING_BOOTSTRAP_FIELDS');
  }

  if (
    typeof data.app.version.latest !== 'string' ||
    typeof data.app.version.minimum_supported !== 'string' ||
    typeof data.maintenance.enabled !== 'boolean' ||
    !Array.isArray(data.localization.supported)
  ) {
    throw new Error('INVALID_BOOTSTRAP_FIELD_TYPES');
  }

  return payload as BootstrapApiResponse;
}
