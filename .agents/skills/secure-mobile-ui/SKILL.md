---
name: secure-mobile-ui
description: >-
  Secure UI patterns for authentication, OTP, registration, password reset,
  session expiry, and permission-denial screens in this Expo (~58.1.1) and
  React Native (0.88.1) app. Activate when building or reviewing auth forms,
  sensitive user data displays, device permission prompts, or gated UI flows.
---

# Secure Mobile UI

Design authentication, session, and permission UI flows in this Expo SDK 58 (`~58.1.1`) and React Native `0.88.1` app so credentials and private user data are never leaked through UI, logs, screenshots, or error messages.

## Repository Context

- Auth/OTP screens currently live as demo views inside `app/[screen].tsx` with guest/onboarding flags in `src/store/appStore.ts` (`zustand ^5.1.0`).
- No `expo-secure-store`, `expo-screen-capture`, or biometric library is currently installed in `package.json`; check `package.json` before importing any native security/privacy package.

## Auth, OTP, and Sensitive Flows

1. **Login, registration, OTP, and password reset**:
   - Configure `TextInput` safely: `secureTextEntry` for passwords/PINs, `autoComplete` and `textContentType` (`"oneTimeCode"` for OTP, `"password"` / `"newPassword"` for passwords), `autoCorrect={false}`, `autoCapitalize="none"` for emails/usernames/codes, and `keyboardType="number-pad"` for numeric OTPs.
   - Do not persist passwords, OTPs, or reset tokens in `useAppStore` (`AsyncStorage`) or component state longer than needed; clear them immediately after submission or unmount.
   - Show explicit, understandable feedback without leaking account existence or internal details (e.g., `"Invalid credentials"` or `"If an account exists, a code was sent"` rather than `"User not found"` or raw server errors).
2. **Session expiry**:
   - When a session expires, clear sensitive in-memory/persisted user data, redirect cleanly to the auth route via `expo-router`, and explain why re-authentication is required without exposing raw HTTP/JWT errors.
3. **Permission-denial flows**:
   - Explain why a permission is needed *before* prompting (clear consent).
   - If denied (or permanently denied), render a non-blocking recovery state explaining the impact and offering a button to open OS settings (`Linking.openSettings()`)—never trap the user or crash.

## Preventing Data Exposure

- **No secrets or PII in UI, logs, or errors**: never render raw tokens, API keys, stack traces, or full phone/email/document values in error banners or `console.*`.
- **Screenshots / app switcher**: for screens displaying sensitive credentials, exam keys, or private PII, note that preventing screenshots/recents previews requires `expo-screen-capture` (which is **not** installed and **requires a native rebuild** if added).
- **Authorization**: never treat disabled buttons, hidden tabs, or client-side role checks in `app/[screen].tsx` or `useAppStore` as authorization—real access control must be enforced by the backend.
