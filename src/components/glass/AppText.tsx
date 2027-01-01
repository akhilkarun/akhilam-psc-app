import { Text, type TextProps } from 'react-native';
import { useAppTheme } from '../../theme';

export type AppTextVariant =
  | 'display'
  | 'hero'
  | 'title'
  | 'heading'
  | 'body'
  | 'bodySmall'
  | 'caption'
  | 'micro'
  | 'label';

export type AppTextProps = TextProps & {
  variant?: AppTextVariant;
  tone?: 'primary' | 'secondary' | 'accent' | 'success' | 'warning' | 'danger' | 'inverse';
  malayalam?: boolean;
  tabular?: boolean;
};

const MALAYALAM_REGEX = /[\u0D00-\u0D7F]/;

export function AppText({
  variant = 'body',
  tone = 'primary',
  malayalam,
  tabular = false,
  style,
  children,
  ...rest
}: AppTextProps) {
  const { colors, fonts, typography } = useAppTheme();
  const base = typography[variant];

  const isMalayalam =
    malayalam ??
    (typeof children === 'string' && MALAYALAM_REGEX.test(children));

  const color =
    tone === 'secondary'
      ? colors.inkSecondary
      : tone === 'accent'
        ? colors.accentText
        : tone === 'success'
          ? colors.emerald
          : tone === 'warning'
            ? colors.amber
            : tone === 'danger'
              ? colors.crimson
              : tone === 'inverse'
                ? colors.onPrimary
                : colors.ink;

  const lineHeight = isMalayalam
    ? Math.max(base.lineHeight, Math.ceil(base.fontSize * 1.55))
    : base.lineHeight;

  return (
    <Text
      allowFontScaling
      {...rest}
      style={[
        {
          color,
          fontFamily: isMalayalam
            ? fonts.malayalam
            : variant === 'display' || variant === 'hero' || variant === 'title' || variant === 'heading'
              ? fonts.heading
              : fonts.body,
          fontSize: base.fontSize,
          lineHeight,
          fontWeight: base.fontWeight,
          fontVariant: tabular ? ['tabular-nums'] : undefined,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
