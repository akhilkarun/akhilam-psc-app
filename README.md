# AKHILAM PSC Expo Demo

Offline React Native demo for the Kerala PSC study application. The app follows the supplied HTML prototype's navy, cobalt, saffron and emerald visual system and includes the A-M screen inventory.

## Install

```powershell
cd akhilam-app
npm install --legacy-peer-deps
```

## Run

```powershell
npm start
npm run android
```

For a physical Android device, install Expo Go and scan the QR code shown in the terminal. For an emulator, start an Android emulator first and run `npm run android`.

## Validate

```powershell
npm run typecheck
npx expo-doctor
```

## Demo flow

1. Open the splash screen.
2. Complete onboarding and continue to demo authentication.
3. Use the prefilled mobile number and the OTP screen.
4. Open the bottom navigation to reach Home, Practice, Alerts, AI Mentor and Progress.
5. Start a mock test from Practice, answer questions, open the grid, mark items for review and submit for a result.

All content is static and no backend or external API is used.
