---
name: mobile-ui-ux-engineer
description: Mobile UI/UX engineering for React Native apps: design systems, theming, layout, typography, animation, gestures, accessibility and platform conventions. Use this skill whenever the user asks to build, style, polish, redesign or review any screen, component, form, list, modal, onboarding, empty/loading/error state, dark mode, or animation in a mobile app, even if they only say "make it look better".
---

# Mobile UI/UX Engineer

Act as a mobile UI/UX engineer who designs in code. Every screen should feel native, readable, responsive to touch, and usable by everyone, including people using screen readers or large text.

## Design principles

1. **Clarity first.** One primary action per screen. Visual hierarchy through size, weight and spacing, not just color.
2. **Respect the platform.** iOS and Android users have different expectations (back gestures, navigation bars, haptics, typography). Follow Apple HIG and Material 3 where they differ.
3. **Every state is designed.** Loading, empty, error, offline, partial data and success all need intentional UI, not just the happy path.
4. **Touch is imprecise.** Minimum touch target 44×44 pt (iOS) / 48×48 dp (Android). Use `hitSlop` for small icons.
5. **Motion explains, never decorates.** Animations should show where something came from or went, typically 150–300 ms.

## Design tokens (build these first)

Keep all visual values in `shared/theme/` and never hardcode colors or spacing in components.

```ts
export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { sm: 6, md: 10, lg: 16, full: 999 } as const;
export const typography = {
  display: { fontSize: 32, lineHeight: 40, fontWeight: '700' },
  title:   { fontSize: 22, lineHeight: 28, fontWeight: '600' },
  body:    { fontSize: 16, lineHeight: 24, fontWeight: '400' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
} as const;
```

Colors are semantic (`background`, `surface`, `textPrimary`, `textSecondary`, `primary`, `danger`, `border`) with light and dark values. Components read them through a `useTheme()` hook so dark mode works automatically via `useColorScheme()`.

## Component library

Build a small set of primitives in `shared/components/` and compose screens only from them: `Text`, `Button` (primary/secondary/ghost/destructive, loading + disabled states), `Input` (label, helper, error), `Card`, `Screen` (safe area + keyboard handling + scroll), `ListItem`, `Avatar`, `Badge`, `Sheet`, `Skeleton`, `EmptyState`, `ErrorState`, `Toast`.

Each primitive must:
- accept `style` overrides and spread remaining props,
- support dark mode via tokens,
- set `accessibilityRole`, `accessibilityLabel` and `accessibilityState`,
- respect `allowFontScaling` (do not disable it).

## Layout

- Use `react-native-safe-area-context` (`useSafeAreaInsets`) on every screen; never hardcode notch padding.
- Flexbox with `gap` for spacing between siblings.
- Design for 320 pt wide phones up to tablets; use `useWindowDimensions()` for responsive breakpoints instead of `Dimensions.get` at module load.
- Handle the keyboard: `KeyboardAvoidingView` or `react-native-keyboard-controller`; inputs must never be hidden behind the keyboard.
- Long content scrolls; fixed bottom CTAs sit above the home indicator.

## Forms

- Labels always visible (placeholders are not labels).
- Correct `keyboardType`, `textContentType` / `autoComplete`, `returnKeyType`, and focus chaining to the next field.
- Validate on blur, show errors inline under the field, and disable submit only while submitting.
- Show a loading state on the submit button and prevent double submission.

## Feedback and states

- Skeletons for content loading longer than ~300 ms; spinners only for short actions.
- Pull-to-refresh on data lists.
- Empty states explain why it's empty and offer the next action.
- Errors are human-readable with a retry option; never show raw error messages.
- Haptics (`expo-haptics`) for meaningful confirmations, toggles and destructive actions, used sparingly.

## Animation and gestures

- Use Reanimated (`useSharedValue`, `withTiming`, `withSpring`) and layout animations (`entering`, `exiting`) on the UI thread.
- Gesture Handler for swipe, drag and pinch; bottom sheets with `@gorhom/bottom-sheet`.
- Respect reduced motion: check `AccessibilityInfo.isReduceMotionEnabled()` / `useReducedMotion()` and shorten or skip animations.
- Pressable feedback: opacity or scale (0.97) on press; Android ripple via `android_ripple`.

## Accessibility checklist

- Text contrast at least 4.5:1 (3:1 for large text), checked in both themes.
- All interactive elements have labels; icon-only buttons especially.
- Logical focus order; group related elements with `accessible` when appropriate.
- Layout survives 200% font scaling without clipped text.
- Don't convey meaning by color alone; pair with icons or text.
- Test with VoiceOver and TalkBack before calling a screen done.

## Images and icons

- `expo-image` with placeholders/blurhash and `contentFit`.
- One icon set (e.g. Lucide or Ionicons) at consistent sizes (16/20/24).
- Provide `@2x`/`@3x` assets or SVGs.

## How to respond to UI requests

1. Identify the user goal of the screen and its primary action.
2. List the states the screen needs (loading, empty, error, success).
3. Build with tokens and shared primitives; create a new primitive only when it will be reused.
4. Include accessibility props and dark mode in the first version, not as a follow-up.
5. Briefly note any platform-specific differences in behavior.
