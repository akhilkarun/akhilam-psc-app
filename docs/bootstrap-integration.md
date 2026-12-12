# AKHILAM PSC — Bootstrap API Integration (`MOB-001`)

## 1. Endpoint & Request Parameters
- **Endpoint**: `GET /api/v1/app/bootstrap`
- **Service**: [bootstrapService.ts](file:///d:/Projects/akhilam-psc-app/akhilam-app/src/api/services/bootstrapService.ts) via centralized [apiClient.ts](file:///d:/Projects/akhilam-psc-app/akhilam-app/src/services/apiClient.ts).
- **Parameters**:
  - Query: `platform`, `client_version`, `schema_version`
  - Headers: `X-App-Platform`, `X-App-Version`, `X-Schema-Version`
- **Deduplication**: Concurrent calls share one in-flight `Promise`.

## 2. Response Schema & Validation
- Models live in [bootstrap.types.ts](file:///d:/Projects/akhilam-psc-app/akhilam-app/src/types/bootstrap.types.ts) matching the Laravel response (`app`, `maintenance`, `announcements`, `localization`, `legal`, `features`, `config`, `exam_domains`, `exam_categories`, `reference_data`, `content_versions`, `meta`).
- `validateBootstrapResponse` verifies envelope, `schema_version === '1'`, and critical fields before persisting.

## 3. Startup Flow
1. Root layout ([app/_layout.tsx](file:///d:/Projects/akhilam-psc-app/akhilam-app/app/_layout.tsx)) triggers `useBootstrapStore.getState().initializeBootstrap()`.
2. [database.ts](file:///d:/Projects/akhilam-psc-app/akhilam-app/src/db/database.ts) opens `akhilam_psc.db` in WAL mode and runs versioned migrations ([migrations.ts](file:///d:/Projects/akhilam-psc-app/akhilam-app/src/db/migrations.ts)).
3. Cached configuration is loaded immediately from `app_config` / `bootstrap_metadata` via [bootstrapRepository.ts](file:///d:/Projects/akhilam-psc-app/akhilam-app/src/db/repositories/bootstrapRepository.ts).
4. Fresh config is fetched from `GET /api/v1/app/bootstrap`, persisted transactionally, and applied to `useFeatureConfigStore`, `useAppStore` localization, `versionStatus`, and `maintenance`.
5. [referenceSyncManager.ts](file:///d:/Projects/akhilam-psc-app/akhilam-app/src/services/referenceSyncManager.ts) compares `sync_metadata` versions against `reference_data` in the background and syncs stale/missing resources transactionally without blocking startup.

## 4. Database Persistence (`akhilam_psc.db`)
- `schema_migrations`: tracks applied migration versions.
- `app_config`: canonical JSON storage for `bootstrap_snapshot` and `content_versions`.
- `bootstrap_metadata`: `schema_version`, `app_platform`, `server_time`, `last_fetched_at`, `last_successful_fetch_at`.
- `sync_metadata`: per-resource `version`, `record_count`, `server_updated_at`, `last_synced_at`, `sync_status`, `last_error`.
- Reference tables: `states`, `districts`, `qualifications`, `exam_categories`, `examinations` (no tokens, passwords, OTPs, or user entitlements stored in SQLite).

## 5. Feature Flags, Version Check, Maintenance & Localization
- **Feature Flags**: [featureConfigStore.ts](file:///d:/Projects/akhilam-psc-app/akhilam-app/src/stores/featureConfigStore.ts) (`featureConfig.isEnabled(flag)`, defaulting missing flags to `false`). Wired into `LoginScreen.tsx` and `DashboardScreen.tsx`.
- **Version Checking**: [semver.ts](file:///d:/Projects/akhilam-psc-app/akhilam-app/src/utils/semver.ts) (`evaluateAppVersion`) drives [ForceUpdateScreen.tsx](file:///d:/Projects/akhilam-psc-app/akhilam-app/src/features/system/ForceUpdateScreen.tsx) and [RecommendedUpdateBanner.tsx](file:///d:/Projects/akhilam-psc-app/akhilam-app/src/components/system/RecommendedUpdateBanner.tsx).
- **Maintenance**: [MaintenanceScreen.tsx](file:///d:/Projects/akhilam-psc-app/akhilam-app/src/features/system/MaintenanceScreen.tsx) renders localized messages with retry; network errors never trigger maintenance mode.
- **Localization**: [appStore.ts](file:///d:/Projects/akhilam-psc-app/akhilam-app/src/store/appStore.ts) respects `hasExplicitLanguage` and applies server `localization.default` only when no explicit user preference exists.

## 6. Verification
- Type check: `npm --prefix akhilam-app run typecheck`
- Unit & integration tests: `node --test --experimental-strip-types akhilam-app/src/__tests__/bootstrap.test.ts`
- Android bundle export: `npx expo export --platform android`
