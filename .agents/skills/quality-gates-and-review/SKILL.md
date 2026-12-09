---
name: quality-gates-and-review
description: >-
  Pre-completion quality gates, verification selection, and honest reporting
  for this Expo (~58.1.1) and React Native (0.88.1) repository. Activate before
  finishing any code, config, or dependency change to verify checks, tests,
  accessibility, platform behavior, and native rebuild impact.
---

# Quality Gates & Review

Select and run the right verification checks before declaring any task complete, and report results with strict accuracy.

## Repository Context

- **Scripts in `package.json`**: `start`, `android`, `ios`, `web`, `typecheck` (`tsc --noEmit`).
- **Currently NOT installed/configured in `package.json`**: `eslint`, `prettier`, `jest`, `jest-expo`, `@testing-library/react-native`. Always inspect `package.json` before running or assuming a script exists.
- **Native model**: Continuous Native Generation (`app.json`, no committed `ios/` or `android/`).

## Verification Gate Checklist

1. **Type check**: run `npm run typecheck` (`npx tsc --noEmit`) after every TypeScript, route, store, or theme change.
2. **Lint & tests (when available)**:
   - Run lint (`npx expo lint` or project lint script) and focused tests (e.g., `npx jest <file>`) if configured in `package.json`.
   - For bug fixes, add a regression test when a test runner is available; for new behavior, add focused tests where practical. If no test/lint tooling is installed, state that explicitly instead of claiming it passed.
3. **Expo & dependency health**:
   - Run `npx expo-doctor` whenever `package.json` or `app.json` changes.
4. **UI, accessibility, and platform review**:
   - Verify loading, empty, error, offline, disabled, and success states for affected UI.
   - Check contrast, touch targets, `accessibilityRole`/`accessibilityLabel`, font scaling, and Android/iOS behavior (`npm run android` / `npm run ios`) appropriate to the change.
5. **Native rebuild & risk callout**:
   - Explicitly warn if the change adds a native module, edits `app.json` native fields/plugins, or upgrades Expo/RN—these **require a native rebuild** and cannot ship via Expo Go or OTA.
   - Highlight any remaining risks or untested paths (e.g., iOS not run on Windows).

## Honest Reporting Rule

- **Never claim a check passed unless you actually ran it** after your final edit and observed it pass.
- Clearly separate: (1) checks run and passed, (2) checks failed with exact errors, and (3) checks not run or unavailable in the repo/environment.
