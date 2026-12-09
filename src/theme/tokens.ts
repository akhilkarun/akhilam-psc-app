export const lightColors = {
  primary: '#1E3A8A',
  cobalt: '#2563EB',
  saffron: '#F97316',
  amber: '#D97706',
  emerald: '#059669',
  crimson: '#DC2626',
  canvas: '#F8FAFC',
  surface: '#FFFFFF',
  border: '#E2E8F0',
  text: '#0F172A',
  secondary: '#475569',
  slate100: '#F1F5F9',
  slate200: '#E2E8F0',
  slate300: '#CBD5E1',
  slate500: '#64748B',
  infoBg: '#EFF6FF',
  infoBorder: '#BFDBFE',
  successBg: '#ECFDF5',
  successBorder: '#A7F3D0',
  successText: '#065F46',
  warningBg: '#FFF7ED',
  warningBorder: '#FED7AA',
  amberBg: '#FFFBEB',
  dangerBg: '#FEF2F2',
  indigoBg: '#EEF2FF',
  badgeBg: '#DBEAFE',
  onPrimary: '#FFFFFF',
  onPrimaryMuted: '#BFDBFE',
  overlay: 'rgba(15, 23, 42, 0.55)',
} as const;

export const darkColors = {
  primary: '#3B82F6',
  cobalt: '#60A5FA',
  saffron: '#FB923C',
  amber: '#FBBF24',
  emerald: '#34D399',
  crimson: '#F87171',
  canvas: '#0B1120',
  surface: '#111827',
  border: '#1E293B',
  text: '#F8FAFC',
  secondary: '#94A3B8',
  slate100: '#1E293B',
  slate200: '#334155',
  slate300: '#475569',
  slate500: '#94A3B8',
  infoBg: '#172554',
  infoBorder: '#1D4ED8',
  successBg: '#064E3B',
  successBorder: '#047857',
  successText: '#A7F3D0',
  warningBg: '#431407',
  warningBorder: '#9A3412',
  amberBg: '#451A03',
  dangerBg: '#450A0A',
  indigoBg: '#1E1B4B',
  badgeBg: '#1E3A8A',
  onPrimary: '#FFFFFF',
  onPrimaryMuted: '#DBEAFE',
  overlay: 'rgba(2, 6, 23, 0.72)',
} as const;

export type ThemeColors = {
  [K in keyof typeof lightColors]: string;
};

// Preserve original export name for backwards compatibility
export const colors = lightColors;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
} as const;

export const typography = {
  display: { fontSize: 30, lineHeight: 36, fontWeight: '900' as const },
  hero: { fontSize: 28, lineHeight: 34, fontWeight: '900' as const },
  title: { fontSize: 17, lineHeight: 24, fontWeight: '800' as const },
  heading: { fontSize: 14, lineHeight: 20, fontWeight: '800' as const },
  body: { fontSize: 13, lineHeight: 20, fontWeight: '600' as const },
  bodySmall: { fontSize: 12, lineHeight: 18, fontWeight: '500' as const },
  caption: { fontSize: 11, lineHeight: 16, fontWeight: '500' as const },
  micro: { fontSize: 10, lineHeight: 14, fontWeight: '600' as const },
  label: { fontSize: 9, lineHeight: 12, fontWeight: '800' as const },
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
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
} as const;

export const layout = {
  maxMobileWidth: 480,
  maxDesktopContentWidth: 920,
  sidebarBreakpoint: 768,
  sidebarWidth: 248,
} as const;

export const motion = {
  fast: 150,
  normal: 250,
  slow: 400,
} as const;
