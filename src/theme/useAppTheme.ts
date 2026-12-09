import { useAppStore } from '../store/appStore';
import {
  darkColors,
  layout,
  lightColors,
  motion,
  radius,
  shadows,
  spacing,
  typography,
  type ThemeColors,
} from './tokens';

export type AppTheme = {
  dark: boolean;
  colors: ThemeColors;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  shadows: typeof shadows;
  layout: typeof layout;
  motion: typeof motion;
};

export function useAppTheme(): AppTheme {
  const dark = useAppStore((state) => state.dark);
  return {
    dark,
    colors: dark ? darkColors : lightColors,
    spacing,
    radius,
    typography,
    shadows,
    layout,
    motion,
  };
}
