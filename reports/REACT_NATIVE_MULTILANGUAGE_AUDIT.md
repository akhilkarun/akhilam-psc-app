# React Native Multilanguage Audit

**Status:** PASS (locale key parity) | WARNING (hardcoded English labels in new feature screens)

## Locale File Parity
- `src/i18n/locales/en.json`: **326 keys**
- `src/i18n/locales/ml.json`: **326 keys**
- Missing in `ml.json`: **0**
- Missing in `en.json`: **0**

## Malayalam Input Validation Fix
- **FIXED** — `src/features/auth/validation/authValidation.ts`: updated `FULL_NAME_ALLOWED_REGEX` to allow `\u{200C}` (ZWNJ) and `\u{200D}` (ZWJ), matching backend `ValidFullName.php`.

## Warnings / Follow-up
- **WARNING** — Several newly added screens (`ClassesLibraryScreen`, `VideoPlayerScreen`, `AudioLessonsScreen`, `AudiobooksLibraryScreen`, `AudiobookDetailScreen`, `CurrentAffairsScreen`, `DevicesScreen`, `ResetPasswordScreen`, `NotificationCenterScreen`, `NotificationPreferencesScreen`, `DoubtForumScreen`, `ThreadDetailScreen`, `QuizBattlesScreen`, `LiveBattleArenaScreen`, `TopContributorsScreen`) render English UI chrome strings directly instead of `t('...')` keys. Backend-provided bilingual content (`title_en`/`title_ml`, `translations[language]`) is already preserved where available.
