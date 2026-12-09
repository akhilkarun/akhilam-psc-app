---
name: mobile-security
description: >-
  Mobile security guidelines for this Expo (~58.1.1) and React Native (0.88.1)
  application. Use this skill whenever handling authentication, OTP/session
  tokens, AsyncStorage or local persistence, deep links (akhilampsc://),
  environment variables, third-party SDKs, logging, or user PII.
---

# Mobile Security

Protect user credentials, personal data, and device/network boundaries in this Expo SDK 58 (`~58.1.1`) and React Native `0.88.1` project. Always inspect `package.json`, `app.json`, and `.gitignore` before recommending or importing security libraries—do not assume a package is installed.

## Current Project Baseline

- **Installed storage**: `@react-native-async-storage/async-storage` (`2.2.0`) and `zustand` (`^5.1.0`) in `src/store/appStore.ts`. Neither `expo-secure-store` nor an encrypted MMKV store is currently installed.
- **Deep linking**: `expo-linking` (`~58.0.17`) and `expo-router` (`~58.0.34`) with URL scheme `akhilampsc` in `app.json`.
- **Environment**: Currently an offline static demo; `.gitignore` ignores `.env*.local`, `*.jks`, `*.p8`, `*.p12`, `*.key`, `*.mobileprovision`, and `*.pem`.

## Credentials, Secrets, and User Data

1. **Never commit secrets or hardcode credentials.** Keep API keys, signing credentials, OAuth client secrets, and private tokens out of `src/`, `app/`, `app.json`, and git history. Use `.env.local` (gitignored) for local dev and EAS Secrets (`eas secret:create`) for builds.
2. **Remember `EXPO_PUBLIC_` is public.** Any variable prefixed with `EXPO_PUBLIC_` is bundled into the JS binary and readable by anyone decompiling the app. Only use it for public endpoints or public client IDs—never for private keys or admin secrets.
3. **Never store tokens or secrets in `AsyncStorage` or `zustand` persisted state.** `AsyncStorage` is unencrypted on disk. For real auth/session tokens, OTP secrets, or sensitive PII, install `expo-secure-store` via `npx expo install expo-secure-store`.
   - Note: Adding `expo-secure-store` adds native code and **requires a native rebuild** (`npx expo run:android` / `npx expo run:ios` or `eas build --profile development`); it will not work via OTA update on an older binary.
4. **Never log tokens, OTPs, passwords, or full auth headers.** Scrub `Authorization`, `Cookie`, OTP codes, and PII from `console.*`, crash reporters, and analytics events. Remove debug `console.log` statements before finishing.
5. **Clear sensitive state on logout/expiry.** Reset Zustand stores and delete SecureStore keys when the user signs out or a session is revoked.

## Deep Links, Input, and Network Boundaries

- **Validate deep link params** (`akhilampsc://` via `expo-router` `useLocalSearchParams`): treat all URL parameters as untrusted strings; validate/sanitize before routing, fetching, or rendering.
- **Enforce HTTPS** for all production API traffic. Do not disable TLS certificate verification or add cleartext traffic exceptions in `app.json` outside explicit local dev.
- **Minimize PII on device**: avoid caching sensitive user documents or exam/profile records unencrypted; respect Android `allowBackup` / iOS data protection if storing user files later.

## Dependency & Verification Rules

- Before adding any security or storage package, check compatibility with Expo SDK 58 and React Native 0.88.1 (`npx expo install <pkg>` and `npx expo-doctor`).
- Warn explicitly whenever a change requires a native rebuild (new native module, config plugin, or `app.json` native permission/entitlement change).
- Run `npm run typecheck` (`tsc --noEmit`), lint (`npx expo lint` if configured), and any focused tests covering auth/storage/deep-link validation. Also verify Android/iOS behavior appropriate to the change.
- **Honest reporting**: report only checks that were actually run and observed passing. If lint, tests, or device verification were not run (or failed), state that plainly.
