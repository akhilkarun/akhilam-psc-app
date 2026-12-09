---
name: expo-build-release
description: >-
  Expo SDK 58 (~58.1.1) and React Native (0.88.1) dependency compatibility,
  native rebuild detection, EAS Build/Submit/Update, and release verification
  workflow. Use this skill when adding or upgrading packages, editing app.json,
  configuring eas.json, troubleshooting native/Metro errors, or preparing
  Android/iOS builds.
---

# Expo Build & Release

Manage dependencies, Continuous Native Generation (CNG), native rebuilds, and Android/iOS releases safely for this Expo SDK 58 (`~58.1.1`) and React Native `0.88.1` project. Always inspect `package.json` and `app.json` before recommending commands or config changes.

## Current Project Baseline

- **Expo / RN**: `expo` `~58.1.1`, `react` `19.3.0`, `react-native` `0.88.1`, `expo-router` `~58.0.34`.
- **Native config**: Managed via `app.json` (`scheme: "akhilampsc"`, `plugins: ["expo-router", "expo-font"]`). `ios/` and `android/` are gitignored and generated via CNG—do not create or edit them by hand.
- **EAS config**: `eas.json` is not yet present in the repo. Use `npx eas-cli@latest <command>` when working with EAS.
- **Package manager**: `npm` (`package-lock.json` present; `README.md` notes `npm install --legacy-peer-deps` if peer dependency conflicts occur).

## Dependency Compatibility Rules

1. **Always use `npx expo install <package>`** instead of bare `npm install` for Expo or React Native packages so SDK 58-compatible versions are resolved.
2. **Validate compatibility** after any dependency change:
   - Run `npx expo-doctor` to catch mismatched SDK versions, duplicate native modules, or invalid `app.json` config.
   - Use `npx expo install --fix` if `expo-doctor` flags version mismatches.
   - Check that third-party RN packages support React `19.3.0`, React Native `0.88.1`, and the New Architecture before adopting them.

## When a Native Rebuild Is Required (Critical Warning)

Warn the user explicitly whenever a change **cannot** run in Expo Go or ship via `eas update` (OTA) and **requires a new native build** (`npx expo run:android`, `npx expo run:ios`, or `eas build`):
- Adding or upgrading any package with native iOS/Android code (e.g., `expo-secure-store`, `@react-native-community/netinfo`, `react-native-reanimated`, native SDKs).
- Adding or modifying `plugins` in `app.json` / `app.config.ts`.
- Changing native fields in `app.json`: `scheme`, `ios.bundleIdentifier`, `android.package`, permissions, entitlements, adaptive icons, or splash/orientation config.
- Upgrading the `expo` or `react-native` version (requires a matching runtime version).

## Secrets, Signing, and Release Hygiene

- **Never commit** keystores (`*.jks`), Apple keys/profiles (`*.p8`, `*.p12`, `*.mobileprovision`), `.env*.local`, or API tokens.
- Store build-time secrets in EAS Secrets (`eas secret:create`) or CI secret managers, never in `app.json` or `eas.json`.
- Keep `runtimeVersion` policy explicit before enabling `eas update` so OTA JS bundles never target an incompatible native binary.
- Never log signing credentials, EAS tokens, or release environment secrets.

## Pre-Release Verification & Honest Reporting

Before declaring a build or release change ready:
1. Run `npm run typecheck` (`tsc --noEmit`).
2. Run lint (`npx expo lint` if configured in the project).
3. Run `npx expo-doctor`.
4. Run focused tests if a test suite is configured.
5. Verify Android (`npm run android` / `eas build --platform android`) and/or iOS (`npm run ios` / `eas build --platform ios`) appropriate to the change.
6. **Honest reporting**: report only the exact commands you ran and observed passing. Explicitly note any checks not run (e.g., iOS build on Windows, lint not configured, no test runner installed).
