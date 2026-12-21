# AKHILAM PSC — Complete API Integration Audit

## Overall Coverage Summary

| Metric | Count |
|---|---:|
| Total Backend APIs | 195 |
| Admin-only APIs (intentionally excluded from mobile) | 5 |
| Signed Media / Download URLs (consumed dynamically via backend URLs) | 11 |
| Alias / Redundant Backend Routes | 4 |
| Integrated in React Native Services | 169 |
| Missing React Native Integrations | 6 |
| RN Service Files Audited | 29 |
| RN Screen / Route Files Audited | 147 |

## Key Findings
1. **153** backend routes (`147` direct + `6` dynamic `${action}` community moderation/join-request routes) are integrated in React Native service files.
2. **11** signed URLs are dynamically returned by backend endpoints (`stream_url`, `cover_url`, `thumbnail_url`, `subtitle_url`, `url`, `download_url`, `avatar_url`).
3. **4** backend alias routes (`exams`, `exams/{id}`, `home/dashboard`, `me/features`) are covered by canonical equivalents (`examinations`, `dashboard`, `me/feature-access`).
4. **22** mobile-facing backend endpoints are currently missing React Native integration or UI wiring (see `API_MISSING_INTEGRATIONS.md`).
5. **1** duplicate/mismatched service (`src/features/notes/services/audiobookApiService.ts`) expects `tracks[]` instead of `chapters[].tracks[]` and duplicates `mediaApiService.ts`.
