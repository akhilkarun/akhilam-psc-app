import { Platform } from 'react-native';

/**
 * AKHILAM PSC — Liquid Glass 2026 Design System Tokens
 *
 * Centralizes all colors, gradients, typography, radii, spacing, shadows,
 * glass surface opacities, blur guidance, motion timings, and interaction sizing.
 * Preserves legacy token names (`primary`, `canvas`, `surface`, `slate*`, etc.)
 * so every existing screen inherits the Liquid Glass 2026 palette seamlessly.
 */

export const lightColors = {
  // Liquid Glass 2026 Core Tokens
  canvas: '#F7F8FA',
  ink: '#0F172A',
  inkSecondary: '#475569',
  accentText: '#4F46E5',
  accentBright: '#6366F1',
  cyan: '#06B6D4',
  teal: '#14B8A6',
  streak: '#FF8200',
  glassFill: 'rgba(255,255,255,0.76)',
  glassFillStrong: 'rgba(255,255,255,0.88)',
  glassFillMuted: 'rgba(255,255,255,0.58)',
  glassBorder: 'rgba(255,255,255,0.65)',
  glassBorderSubtle: 'rgba(15,23,42,0.08)',
  glassHighlight: 'rgba(255,255,255,0.95)',
  navFill: 'rgba(255,255,255,0.90)',
  navBorder: 'rgba(255,255,255,0.82)',
  ambientPrimary: 'rgba(99,102,241,0.12)',
  ambientCyan: 'rgba(6,182,212,0.10)',

  // Semantic Palette (Backwards-compatible keys)
  primary: '#4F46E5',
  cobalt: '#06B6D4',
  saffron: '#FF8200',
  amber: '#F59E0B',
  emerald: '#059669',
  crimson: '#DC2626',
  surface: 'rgba(255,255,255,0.88)',
  surfaceSolid: '#FFFFFF',
  border: 'rgba(15,23,42,0.08)',
  text: '#0F172A',
  secondary: '#475569',
  slate100: 'rgba(241,245,249,0.88)',
  slate200: 'rgba(226,232,240,0.85)',
  slate300: '#CBD5E1',
  slate500: '#64748B',
  infoBg: 'rgba(239,246,255,0.88)',
  infoBorder: 'rgba(99,102,241,0.22)',
  successBg: 'rgba(236,253,245,0.90)',
  successBorder: 'rgba(5,150,105,0.24)',
  successText: '#065F46',
  warningBg: 'rgba(255,247,237,0.92)',
  warningBorder: 'rgba(245,158,11,0.28)',
  amberBg: 'rgba(255,251,235,0.92)',
  dangerBg: 'rgba(254,242,242,0.92)',
  indigoBg: 'rgba(238,242,255,0.90)',
  badgeBg: 'rgba(99,102,241,0.14)',
  onPrimary: '#FFFFFF',
  onPrimaryMuted: '#E0E7FF',
  overlay: 'rgba(15,23,42,0.48)',
} as const;

export const darkColors = {
  // Liquid Glass 2026 Core Tokens
  canvas: '#0D0F14',
  ink: '#F0F2F5',
  inkSecondary: '#A7ACB8',
  accentText: '#A5B4FC',
  accentBright: '#6366F1',
  cyan: '#06B6D4',
  teal: '#14B8A6',
  streak: '#FF8200',
  glassFill: 'rgba(18,21,30,0.74)',
  glassFillStrong: 'rgba(18,21,30,0.88)',
  glassFillMuted: 'rgba(255,255,255,0.06)',
  glassBorder: 'rgba(255,255,255,0.08)',
  glassBorderSubtle: 'rgba(255,255,255,0.07)',
  glassHighlight: 'rgba(255,255,255,0.14)',
  navFill: 'rgba(18,21,30,0.88)',
  navBorder: 'rgba(255,255,255,0.10)',
  ambientPrimary: 'rgba(99,102,241,0.18)',
  ambientCyan: 'rgba(6,182,212,0.14)',

  // Semantic Palette (Backwards-compatible keys)
  primary: '#6366F1',
  cobalt: '#22D3EE',
  saffron: '#FF8200',
  amber: '#F59E0B',
  emerald: '#10B981',
  crimson: '#F87171',
  surface: 'rgba(18,21,30,0.82)',
  surfaceSolid: '#12151E',
  border: 'rgba(255,255,255,0.09)',
  text: '#F0F2F5',
  secondary: '#A7ACB8',
  slate100: 'rgba(255,255,255,0.07)',
  slate200: 'rgba(255,255,255,0.12)',
  slate300: '#475569',
  slate500: '#94A3B8',
  infoBg: 'rgba(99,102,241,0.16)',
  infoBorder: 'rgba(99,102,241,0.32)',
  successBg: 'rgba(5,150,105,0.18)',
  successBorder: 'rgba(16,185,129,0.32)',
  successText: '#6EE7B7',
  warningBg: 'rgba(245,158,11,0.16)',
  warningBorder: 'rgba(245,158,11,0.32)',
  amberBg: 'rgba(245,158,11,0.14)',
  dangerBg: 'rgba(220,38,38,0.18)',
  indigoBg: 'rgba(99,102,241,0.18)',
  badgeBg: 'rgba(99,102,241,0.22)',
  onPrimary: '#FFFFFF',
  onPrimaryMuted: '#C7D2FE',
  overlay: 'rgba(2,6,23,0.76)',
} as const;

export type ThemeColors = {
  [K in keyof typeof lightColors]: string;
};

export type ThemeMode = 'system' | 'light' | 'dark';

// Preserve original export name for backwards compatibility
export const colors = lightColors;

export const gradients = {
  primaryButton: ['#4F46E5', '#0E7490'] as const,
  accent: ['#6366F1', '#06B6D4'] as const,
  success: ['#059669', '#0D9488'] as const,
  streak: ['#FF8200', '#F59E0B'] as const,
  danger: ['#DC2626', '#E11D48'] as const,
} as const;

export const fonts = {
  heading: Platform.select({ ios: 'System', android: 'sans-serif-medium', default: 'Plus Jakarta Sans, Inter, sans-serif' }),
  body: Platform.select({ ios: 'System', android: 'sans-serif', default: 'Inter, system-ui, sans-serif' }),
  malayalam: Platform.select({ ios: 'System', android: 'sans-serif', default: 'Noto Sans Malayalam, sans-serif' }),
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

export const radius = {
  sm: 10,
  md: 14,
  lg: 20,
  tile: 22,
  xl: 26,
  card: 26,
  nav: 32,
  button: 999,
  pill: 999,
  full: 999,
} as const;

export const typography = {
  display: { fontSize: 30, lineHeight: 38, fontWeight: '800' as const, letterSpacing: -0.5 },
  hero: { fontSize: 26, lineHeight: 34, fontWeight: '800' as const, letterSpacing: -0.4 },
  title: { fontSize: 18, lineHeight: 26, fontWeight: '800' as const, letterSpacing: -0.2 },
  heading: { fontSize: 15, lineHeight: 22, fontWeight: '700' as const },
  body: { fontSize: 13, lineHeight: 20, fontWeight: '500' as const },
  bodySmall: { fontSize: 12, lineHeight: 18, fontWeight: '500' as const },
  caption: { fontSize: 11, lineHeight: 16, fontWeight: '500' as const },
  micro: { fontSize: 10, lineHeight: 14, fontWeight: '600' as const },
  label: { fontSize: 9.5, lineHeight: 13, fontWeight: '800' as const, letterSpacing: 0.4 },
} as const;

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
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 20,
    elevation: 3,
  },
  glass: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 4,
  },
  navPill: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.14,
    shadowRadius: 28,
    elevation: 12,
  },
  accentGlow: {
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.32,
    shadowRadius: 18,
    elevation: 6,
  },
} as const;

export const glass = {
  blurIntensity: {
    light: 24,
    dark: 24,
    nav: 28,
    pill: 20,
  },
  opacity: {
    lightCard: 0.76,
    darkCard: 0.74,
    lightPill: 0.88,
    darkPill: 0.84,
    disabled: 0.52,
    pressed: 0.88,
  },
} as const;

export const interaction = {
  pressScale: 0.96,
  orbPressScale: 0.92,
  minTouchTarget: 44,
  quizTouchTarget: 48,
} as const;

export const layout = {
  maxMobileWidth: 480,
  maxDesktopContentWidth: 920,
  sidebarBreakpoint: 768,
  sidebarWidth: 248,
} as const;

export const motion = {
  fast: 140,
  normal: 220,
  slow: 360,
} as const;
