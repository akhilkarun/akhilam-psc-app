import { useColorScheme } from 'react-native';
import { useAppStore } from '../store/appStore';
import {
  darkColors,
  fonts,
  glass,
  gradients,
  interaction,
  layout,
  lightColors,
  motion,
  radius,
  shadows,
  spacing,
  typography,
  type ThemeColors,
  type ThemeMode,
} from './tokens';

export type AppTheme = {
  dark: boolean;
  themeMode: ThemeMode;
  colors: ThemeColors;
  gradients: typeof gradients;
  fonts: typeof fonts;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  shadows: typeof shadows;
  glass: typeof glass;
  interaction: typeof interaction;
  layout: typeof layout;
  motion: typeof motion;
};

export function useAppTheme(): AppTheme {
  const systemScheme = useColorScheme();
  const themeMode = useAppStore((state) => state.themeMode);
  const storeDark = useAppStore((state) => state.dark);

  const dark =
    themeMode === 'system'
      ? systemScheme === 'dark'
      : themeMode === 'dark' || (themeMode === 'light' ? false : storeDark);

  return {
    dark,
    themeMode,
    colors: dark ? darkColors : lightColors,
    gradients,
    fonts,
    spacing,
    radius,
    typography,
    shadows,
    glass,
    interaction,
    layout,
    motion,
  };
}
