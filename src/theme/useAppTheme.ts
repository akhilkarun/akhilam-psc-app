import { useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { useAppStore } from '../store/appStore';
import {
  DEFAULT_THEME_ID,
  THEME_DEFINITIONS,
  type ThemeDefinition,
  type ThemeId,
  resolveThemeId,
} from './themes';
import {
  buildGradients,
  fonts,
  glass,
  interaction,
  layout,
  motion,
  radius,
  shadows,
  spacing,
  typography,
  type ThemeColors,
  type ThemeMode,
} from './tokens';

export type AppTheme = {
  themeId: ThemeId;
  definition: ThemeDefinition;
  dark: boolean;
  themeMode: ThemeMode;
  statusBarStyle: 'light' | 'dark';
  colors: ThemeColors;
  gradients: ReturnType<typeof buildGradients>;
  fonts: typeof fonts;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  shadows: typeof shadows;
  glass: typeof glass;
  interaction: typeof interaction;
  layout: typeof layout;
  motion: typeof motion;
  setThemeId: (themeId: ThemeId) => void;
  setThemeMode: (mode: ThemeMode) => void;
};

export function useAppTheme(): AppTheme {
  const systemScheme = useColorScheme();
  const rawThemeId = useAppStore((state) => state.themeId);
  const themeMode = useAppStore((state) => state.themeMode);
  const storeDark = useAppStore((state) => state.dark);
  const setThemeId = useAppStore((state) => state.setThemeId);
  const setThemeMode = useAppStore((state) => state.setThemeMode);

  const themeId = resolveThemeId(rawThemeId ?? DEFAULT_THEME_ID);
  const definition = THEME_DEFINITIONS[themeId];

  const dark =
    themeMode === 'system'
      ? systemScheme === 'dark'
      : themeMode === 'dark'
        ? true
        : themeMode === 'light'
          ? false
          : storeDark;

  const palette = dark ? definition.dark : definition.light;

  return useMemo(
    () => ({
      themeId,
      definition,
      dark,
      themeMode,
      statusBarStyle: palette.statusBarStyle,
      colors: palette,
      gradients: buildGradients(palette),
      fonts,
      spacing,
      radius,
      typography,
      shadows,
      glass,
      interaction,
      layout,
      motion,
      setThemeId,
      setThemeMode,
    }),
    [themeId, definition, dark, themeMode, palette, setThemeId, setThemeMode],
  );
}
