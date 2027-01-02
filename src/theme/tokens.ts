import { Platform } from 'react-native';
import {
  DEFAULT_THEME_ID,
  THEME_DEFINITIONS,
  type ThemeId,
  type ThemePalette,
} from './themes';

/**
 * AKHILAM PSC — Editorial Design System Tokens
 *
 * Centralises spacing, radii, typography (with Malayalam-safe line-heights),
 * restrained flat-first shadows, motion, interaction targets, and default palette.
 * Dynamic brand colors are resolved via `useAppTheme()` from `THEME_DEFINITIONS`.
 */

export const lightColors = THEME_DEFINITIONS[DEFAULT_THEME_ID].light;
export const darkColors = THEME_DEFINITIONS[DEFAULT_THEME_ID].dark;

export type ThemeColors = ThemePalette;
export type ThemeMode = 'system' | 'light' | 'dark';

export const colors = lightColors;

/**
 * Subtle single-purpose gradients kept solely for brand hero crests or legacy callers.
 * Regular buttons, cards, and navigation remain crisp and solid.
 */
export function buildGradients(palette: ThemePalette) {
  return {
    primaryButton: [palette.buttonPrimaryBg, palette.primary] as const,
    accent: [palette.primary, palette.secondaryBrand] as const,
    success: [palette.success, palette.secondaryBrand] as const,
    streak: [palette.accent, palette.warning] as const,
    danger: [palette.danger, palette.danger] as const,
  } as const;
}

export const gradients = buildGradients(lightColors);

/**
 * Typography families.
 * Configured for Plus Jakarta Sans (Latin) + Noto Sans Malayalam (Malayalam)
 * with graceful platform fallbacks until bundled font assets are loaded.
 */
export const fonts = {
  heading: Platform.select({
    ios: 'System',
    android: 'sans-serif-medium',
    default: "'Plus Jakarta Sans', system-ui, sans-serif",
  }),
  body: Platform.select({
    ios: 'System',
    android: 'sans-serif',
    default: "'Plus Jakarta Sans', system-ui, sans-serif",
  }),
  malayalam: Platform.select({
    ios: 'System',
    android: 'sans-serif',
    default: "'Noto Sans Malayalam', sans-serif",
  }),
  mono: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }),
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

/**
 * Calm editorial border-radius scale.
 * Avoids oversized bubbly cards while keeping buttons and pills approachable.
 */
export const radius = {
  sm: 6,
  md: 10,
  lg: 14,
  tile: 12,
  xl: 18,
  card: 14,
  nav: 0,
  button: 10,
  pill: 999,
  full: 999,
} as const;

/**
 * Accessible typographic scale.
 * Minimum readable text is 11.5–12px; Malayalam helpers expand line-height cleanly.
 */
export const typography = {
  display: { fontSize: 28, lineHeight: 36, fontWeight: '800' as const, letterSpacing: -0.4 },
  hero: { fontSize: 24, lineHeight: 32, fontWeight: '800' as const, letterSpacing: -0.3 },
  title: { fontSize: 19, lineHeight: 27, fontWeight: '700' as const, letterSpacing: -0.2 },
  heading: { fontSize: 16, lineHeight: 24, fontWeight: '700' as const },
  body: { fontSize: 15, lineHeight: 23, fontWeight: '400' as const },
  bodyMedium: { fontSize: 15, lineHeight: 23, fontWeight: '500' as const },
  bodySmall: { fontSize: 13.5, lineHeight: 20, fontWeight: '400' as const },
  caption: { fontSize: 12, lineHeight: 18, fontWeight: '500' as const },
  micro: { fontSize: 11, lineHeight: 16, fontWeight: '600' as const },
  label: { fontSize: 11, lineHeight: 16, fontWeight: '700' as const, letterSpacing: 0.4 },
} as const;

/**
 * Flat-first elevation rules.
 * Shadows are reserved for floating sheets, modals, and the mini audio player.
 */
export const shadows = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  card: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
  glass: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 3,
  },
  navPill: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 22,
    elevation: 8,
  },
  sheet: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.10,
    shadowRadius: 16,
    elevation: 10,
  },
  accentGlow: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
} as const;

export const glass = {
  blurIntensity: {
    light: 0,
    dark: 0,
    nav: 0,
    pill: 0,
  },
  opacity: {
    lightCard: 1,
    darkCard: 1,
    lightPill: 1,
    darkPill: 1,
    disabled: 0.56,
    pressed: 0.86,
  },
} as const;

export const interaction = {
  pressScale: 0.98,
  orbPressScale: 0.94,
  minTouchTarget: 44,
  quizTouchTarget: 52,
} as const;

export const layout = {
  maxMobileWidth: 520,
  maxDesktopContentWidth: 960,
  sidebarBreakpoint: 768,
  sidebarWidth: 256,
} as const;

export const motion = {
  fast: 140,
  normal: 200,
  slow: 320,
} as const;

export type { ThemeId };
