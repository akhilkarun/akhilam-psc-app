---
name: react-native-testing
description: >-
  Testing strategy and verification workflow for this Expo (~58.1.1) and React
  Native (0.88.1) TypeScript project. Use this skill when writing unit tests,
  component tests, regression tests for bug fixes, or verifying changes before
  completing a task.
---

# React Native Testing & Verification

Ensure changes in this Expo SDK 58 (`~58.1.1`), React `19.3.0`, React Native `0.88.1`, and TypeScript `~6.0.3` codebase are verified with appropriate static checks, tests, and platform validation. Always inspect `package.json` first—do not assume Jest or Testing Library is already installed.

## Current Project Baseline

- **Installed verification script**: `npm run typecheck` (`tsc --noEmit`, with `strict: true` in `tsconfig.json`).
- **Currently NOT installed in `package.json`**: `jest`, `jest-expo`, `@testing-library/react-native`, `eslint`, or E2E runners (Maestro/Detox).
- **App architecture**: Expo Router (`~58.0.34`) routes in `app/`, UI primitives in `src/components/`, static data in `src/data/`, and Zustand (`^5.1.0`) store in `src/store/appStore.ts`.

## Setting Up Tests (Only When Needed / Requested)

If tests are required and no test runner is present in `package.json`:
1. Check Expo SDK 58 compatibility first (`npx expo install jest-expo jest @types/jest @testing-library/react-native --dev` or check `https://docs.expo.dev/versions/v58.0.0/`).
2. Do not install dependencies silently if the task forbids it—report the missing test setup and ask or propose the exact `npx expo install` command.
3. Prefer pure JS/TS unit tests for Zustand stores (`src/store/`), formatters, and API mappers, and React Native Testing Library for `src/components/` and `app/` screens.

## What to Test

- **Stores & pure logic**: test state transitions, edge cases, and selectors in `src/store/` directly without rendering UI.
- **Components & screens**: query by accessible role/text (`getByRole`, `getByText`, `getByLabelText`) rather than testIDs or internal state. Cover loading, empty, offline, error, and success states.
- **API boundaries**: mock at the API client or fetch/MSW boundary—never mock internal component hooks to fake success.
- **Regression tests for bug fixes**: whenever fixing a bug, write a focused regression test that reproduces the failure before the fix (or explain clearly if no test runner is installed in the project yet).

## Verification Checklist (Run What Applies)

1. **Type check**: `npm run typecheck` (`npx tsc --noEmit`).
2. **Lint**: check `package.json` for a lint script or run `npx expo lint` if ESLint is configured. If ESLint is not installed, do not claim lint passed—note that linting is not configured.
3. **Focused tests**: run only the relevant test files (e.g., `npx jest path/to/file.test.ts`) when a test suite exists.
4. **Expo health**: run `npx expo-doctor` when dependencies or `app.json` change.
5. **Android / iOS verification**:
   - Verify layout, safe areas, keyboard handling, navigation (`app/[screen].tsx`, `app/_layout.tsx`), and touch targets on Android (`npm run android`) and/or iOS (`npm run ios`) appropriate to the change.
   - Note if a change adds native modules or `app.json` native config, which **requires a native rebuild** rather than Expo Go or OTA.
6. **Security hygiene in tests**: use synthetic/fake fixtures only—never use real tokens, OTPs, or user PII in test files or snapshots, and never log credentials in test output.

## Honest Reporting

- **Never claim a check passed unless you actually ran it** after your final edit and observed it pass.
- Clearly separate: checks run and passed, checks that failed (with the exact error), and checks skipped or unavailable (e.g., no test runner installed, no iOS simulator on Windows).
