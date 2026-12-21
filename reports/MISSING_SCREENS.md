# Missing Screens & Subpages

1. **Reset Password Screen / Form** (`app/reset-password.tsx`): Completes `POST /api/v1/auth/password/reset` after `POST /api/v1/auth/forgot-password`.
2. **Connected Devices Management** (in Profile Settings / `app/profile/devices.tsx`): Lists active devices (`GET /api/v1/user/devices`) and registers/updates current device (`PUT /api/v1/user/devices/current`).
3. **Change Password Form** (in `ProfileSettingsScreen.tsx` / `app/profile/password.tsx`): Calls `PUT /api/v1/user/password`.
4. **Current Affairs Full Feed Screen** (`app/current-affairs.tsx` or integrated C6): Calls `GET /api/v1/current-affairs` with search/pagination instead of only showing the 5-item dashboard preview.
