# Partially Implemented or Incorrectly Integrated APIs

1. **`src/features/notes/services/audiobookApiService.ts`**:
   - **Issue**: `AudiobookDetail` expects `tracks?: [...]` whereas `MobileAudioController::showAudiobook` returns `chapters: [{ tracks: [...] }]`.
   - **Correction**: Route `StudyNotesLibraryScreen.tsx` to `mediaApiService.ts` and remove/deprecate `audiobookApiService.ts`.
2. **`src/features/profile/EditProfileScreen.tsx` & `profileApiService.ts`**:
   - **Issue**: Avatar upload (`POST /api/v1/user/profile/avatar`) and password change (`PUT /api/v1/user/password`) and device management (`GET /api/v1/user/devices`, `PUT /api/v1/user/devices/current`) are not wired into `profileApiService.ts` / Profile screens.
   - **Correction**: Add multipart avatar upload, change password, and active devices list/sync to `profileApiService.ts` and Profile screens.
3. **`src/features/auth/` (`ResetPasswordScreen` / `ForgotPasswordScreen`)**:
   - **Issue**: `POST /api/v1/auth/password/reset` is implemented on backend but not wired in `authApiService.ts`.
   - **Correction**: Add `resetPassword` to `authApiService.ts` and wire the reset password flow.
4. **`src/features/pyq/OfflineDownloadsScreen.tsx` & `studyMaterialsApiService.ts`**:
   - **Issue**: `POST /api/v1/offline-packages/{package:uuid}/download-url`, `POST /api/v1/sync/batch`, and `GET /api/v1/study-materials/{material:uuid}/download` are not wired in `studyMaterialsApiService.ts`.
   - **Correction**: Add these methods and wire them into `OfflineDownloadsScreen.tsx` and `StudyNotesLibraryScreen.tsx`.
