---
name: navigation-and-state
description: >-
  Expo Router (~58.0.34) navigation and Zustand (^5.1.0) state ownership rules
  for this Expo (~58.1.1) and React Native (0.88.1) app. Activate when adding
  routes, handling deep links (akhilampsc://), managing Zustand slices, or
  deciding where state should live.
---

# Navigation & State Management

Keep routing typed and predictable with `expo-router` (`~58.0.34`), and maintain clear ownership between server state, app/session state, and local UI state.

## Repository Context

- **Navigation**: `expo-router` with `app/_layout.tsx` (`<Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }} />`), `app/index.tsx` (`<Redirect href="/A1" />`), `app/[screen].tsx` (`useLocalSearchParams`, `useRouter`), and URL scheme `akhilampsc` in `app.json`.
- **State**: `src/store/appStore.ts` (`zustand ^5.1.0` + `persist` with `@react-native-async-storage/async-storage` `2.2.0`). No server-state cache library (e.g., TanStack Query) is currently installed.

## Navigation Rules

1. **Typed routes and params**:
   - Use typed `Href` values or typed route helpers with `router.push` / `Link`—avoid `route as never` casts.
   - Validate `useLocalSearchParams` and deep-link (`akhilampsc://`) parameters at the route entry (fallback safely to a known screen or error view if an ID is invalid).
2. **Separate navigation from presentation**:
   - Keep pure UI cards/buttons unaware of `useRouter` where practical; pass `onPress` callbacks from screen/container components so primitives in `src/components/` stay reusable and testable.
3. **Auth & onboarding gating**:
   - Drive auth/onboarding redirects from root/layout session state rather than scattered imperative `router.replace` calls inside leaf components.

## State Ownership & Hygiene

- **Server state** (API data, lists, user profile): belongs in a dedicated query cache or feature service/hook—never mix raw fetched server collections into `useAppStore` persistence.
- **App / session state** (`language`, `dark`, `onboardingComplete`, `guest`, persisted non-sensitive preferences): belongs in `useAppStore` (or focused Zustand slices), using narrow selectors (`useAppStore((s) => s.language)`) to avoid unnecessary re-renders.
- **Temporary UI state** (search `query`, modal visibility, form inputs, active question index): keep local to the screen/component or a feature hook; do not promote ephemeral UI state to global Zustand.
- **Avoid bugs**: never duplicate derived state (compute with `useMemo` or selectors), guard `setInterval`/async callbacks against stale closures (functional state updates + cleanup), and keep sensitive tokens out of `AsyncStorage`.
