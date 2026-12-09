---
name: design-system-governance
description: >-
  Governance for semantic design tokens, shared UI primitives, theming
  (light/dark), accessibility, and required UI states in this Expo (~58.1.1)
  and React Native (0.88.1) app. Activate when creating or updating theme
  tokens in src/theme.ts, primitives in src/components/, or screen styling.
---

# Design System Governance

Keep visual styling consistent, accessible, and maintainable across `src/theme.ts`, `src/components/AppPrimitives.tsx`, `src/components/BottomNavigation.tsx`, and `app/` screens.

## Repository Context

- `src/theme.ts` currently defines `colors` (light palette only), `spacing`, and `radius`. It does not yet define `typography`, `elevation`, `motion`, or a dark-mode color map (even though `useAppStore` has a `dark: boolean` flag).
- `src/components/AppPrimitives.tsx` provides `AppLogo`, `Card`, `PrimaryButton` (`primary` | `secondary` | `danger`), `AppHeader`, and `SectionTitle`.
- `app/[screen].tsx` currently contains inline helper components (`ActionCard`, `StatCard`) and raw hex/font sizes.

## Token & Primitive Rules

1. **Enforce semantic tokens in `src/theme.ts`**:
   - Use `colors`, `spacing`, and `radius` from `src/theme.ts`—never hardcode hex colors, magic padding/margins, or border radii when a token exists.
   - When adding typography, elevation/shadow, or animation timing/spring tokens, define them in `src/theme.ts` (`as const`) rather than scattering values in screens.
   - Prefer semantic color roles (`canvas`, `surface`, `text`, `secondary`, `border`, `primary`, `danger`) over raw palette names when styling components.
2. **Reuse and extend shared primitives**:
   - Build screens from `src/components/AppPrimitives.tsx` (`Card`, `PrimaryButton`, `AppHeader`, `SectionTitle`).
   - Promote repeated screen-local patterns (such as `ActionCard` or `StatCard` in `app/[screen].tsx`) into `src/components/` with typed variants instead of duplicating styles.
3. **Light/dark theme parity**:
   - Support both light and dark modes driven by `useAppStore((s) => s.dark)` (or system scheme) via a shared theme resolver/hook so components never hardcode `#FFFFFF` or light-only backgrounds.
4. **Accessibility, large text, and platform differences**:
   - Keep `allowFontScaling` enabled, verify layouts at large font sizes (avoid fixed heights that clip wrapped text—use `minHeight` instead of `height`), maintain >= 4.5:1 text contrast (3:1 large text), and keep touch targets >= 44x44 pt (iOS) / 48x48 dp (Android).
   - Handle iOS vs. Android differences (shadows vs. `elevation`, ripple via `android_ripple`, safe areas via `react-native-safe-area-context`) inside shared primitives.
5. **Required component/screen states**:
   - Every interactive or data-backed component/screen must intentionally design **loading, empty, error, offline, disabled, and success** states—never only the happy path.
