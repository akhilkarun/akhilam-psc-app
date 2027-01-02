import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Image,
  type ImageSourcePropType,
  Platform,
  Pressable,
  type StyleProp,
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native';
import type { Href } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useActionGuard } from '../../hooks/useActionGuard';
import { useAppTheme } from '../../theme';
import { AppBackButton } from '../navigation/AppBackButton';

const BRAND_LOGO = require('../../../assets/logo.png') as ImageSourcePropType;

export function AppLogo({ size = 38 }: { size?: number }) {
  const { colors } = useAppTheme();
  return (
    <View
      accessibilityLabel="AKHILAM PSC"
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        padding: Math.max(2, Math.round(size * 0.06)),
        borderWidth: 1,
        borderColor: colors.border,
      }}
    >
      <Image
        source={BRAND_LOGO}
        resizeMode="contain"
        style={{ width: '100%', height: '100%' }}
      />
    </View>
  );
}

/**
 * Editorial flat Card primitive — hairline border, generous breathing room,
 * zero glassmorphism or heavy shadows.
 */
export function Card({
  children,
  style,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors, radius, shadows, spacing } = useAppTheme();
  return (
    <View
      style={[
        {
          backgroundColor: colors.glassFillStrong,
          borderRadius: radius.card,
          borderWidth: 1,
          borderColor: colors.glassBorder,
          borderTopColor: colors.glassHighlight,
          padding: spacing.lg,
        },
        // Avoid Android elevation bleed through translucent rgba card backgrounds.
        Platform.OS === 'ios' ? shadows.glass : null,
        style,
      ]}
    >
      {children}
    </View>
  );
}

/**
 * Refined Liquid Glass PrimaryButton — subtle theme-reactive glossy sheen
 * with luminous inner top highlight. Adapts instantly across all 3 themes.
 */
export function PrimaryButton({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  disableGuard = false,
  cooldownMs,
  style,
}: {
  label: string;
  onPress: () => void | Promise<unknown>;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  loading?: boolean;
  disableGuard?: boolean;
  cooldownMs?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors, gradients, interaction, radius, shadows } = useAppTheme();
  const guard = useActionGuard({ enabled: !disableGuard, cooldownMs });
  const effectiveLoading = loading || guard.isPending;
  const isDisabled = disabled || effectiveLoading;

  const fg =
    isDisabled
      ? colors.buttonDisabledText
      : variant === 'danger'
        ? '#FFFFFF'
        : variant === 'secondary'
          ? colors.buttonSecondaryText
          : colors.buttonPrimaryText;

  if (variant === 'secondary' || isDisabled) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: isDisabled, busy: effectiveLoading }}
        disabled={isDisabled}
        onPress={() => {
          void guard.run(onPress);
        }}
        style={({ pressed }) => [
          {
            minHeight: 48,
            borderRadius: radius.button,
            backgroundColor: isDisabled ? colors.buttonDisabledBg : colors.glassFillStrong,
            borderWidth: 1,
            borderColor: isDisabled ? colors.border : colors.glassBorder,
            borderTopColor: isDisabled ? colors.border : colors.glassHighlight,
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'row',
            gap: 8,
            paddingHorizontal: 18,
            opacity: pressed && !isDisabled ? 0.86 : 1,
            transform: [{ scale: pressed && !isDisabled ? interaction.pressScale : 1 }],
          },
          !isDisabled ? shadows.card : null,
          style,
        ]}
      >
        {effectiveLoading ? <ActivityIndicator size="small" color={fg} /> : null}
        <Text style={{ color: fg, fontWeight: '700', fontSize: 14, textAlign: 'center' }}>
          {label}
        </Text>
      </Pressable>
    );
  }

  const gradColors = variant === 'danger' ? gradients.danger : gradients.primaryButton;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: effectiveLoading }}
      disabled={isDisabled}
      onPress={() => {
        void guard.run(onPress);
      }}
      style={({ pressed }) => [
        {
          borderRadius: radius.button,
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: 'rgba(255,255,255,0.12)',
          borderTopColor: 'rgba(255,255,255,0.32)',
          opacity: pressed ? 0.9 : 1,
          transform: [{ scale: pressed ? interaction.pressScale : 1 }],
        },
        shadows.card,
        style,
      ]}
    >
      <LinearGradient
        colors={gradColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          minHeight: 48,
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'row',
          gap: 8,
          paddingHorizontal: 18,
        }}
      >
        {effectiveLoading ? <ActivityIndicator size="small" color={fg} /> : null}
        <Text style={{ color: fg, fontWeight: '700', fontSize: 14, textAlign: 'center' }}>
          {label}
        </Text>
      </LinearGradient>
    </Pressable>
  );
}

/**
 * Frosted Liquid Glass AppHeader — luminous hairline divider, crisp typography.
 */
export function AppHeader({
  title,
  subtitle,
  onBack,
  showBack,
  fallbackHref,
  right,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  showBack?: boolean;
  fallbackHref?: Href;
  right?: ReactNode;
}) {
  const { colors, spacing } = useAppTheme();
  const shouldShowBack = showBack ?? Boolean(onBack);
  return (
    <View
      style={{
        minHeight: 58,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderBottomWidth: 1,
        borderBottomColor: colors.divider,
        backgroundColor: colors.surface,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: spacing.sm,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, gap: spacing.sm }}>
        {shouldShowBack ? (
          <AppBackButton onPress={onBack} fallbackHref={fallbackHref} />
        ) : null}
        {!shouldShowBack ? <AppLogo size={34} /> : null}
        <View style={{ flex: 1 }}>
          <Text numberOfLines={1} style={{ color: colors.headerText, fontWeight: '700', fontSize: 16 }}>
            {title}
          </Text>
          {subtitle ? (
            <Text numberOfLines={1} style={{ color: colors.secondary, fontSize: 12, marginTop: 1 }}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>
      {right}
    </View>
  );
}

export function SectionTitle({
  children,
  style,
}: {
  children: ReactNode;
  style?: StyleProp<TextStyle>;
}) {
  const { colors } = useAppTheme();
  return (
    <Text style={[{ color: colors.text, fontWeight: '700', fontSize: 16, letterSpacing: -0.2 }, style]}>
      {children}
    </Text>
  );
}

export function ActionCard({
  title,
  subtitle,
  onPress,
  tone = 'primary',
}: {
  title: string;
  subtitle: string;
  onPress: () => void | Promise<unknown>;
  tone?: 'primary' | 'saffron' | 'emerald';
}) {
  const { colors, interaction, radius, spacing } = useAppTheme();
  const guard = useActionGuard();
  const accentBar =
    tone === 'saffron' ? colors.accent : tone === 'emerald' ? colors.success : colors.primary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ busy: guard.isPending }}
      disabled={guard.isPending}
      onPress={() => {
        void guard.run(onPress);
      }}
      style={({ pressed }) => [
        {
          flexBasis: '48%',
          flexGrow: 1,
          transform: [{ scale: pressed ? interaction.pressScale : 1 }],
        },
      ]}
    >
      <Card
        style={{
          borderLeftWidth: 3,
          borderLeftColor: accentBar,
          borderRadius: radius.md,
          minHeight: 84,
          padding: spacing.md,
        }}
      >
        <Text style={{ color: colors.text, fontWeight: '700', fontSize: 13.5 }}>{title}</Text>
        <Text style={{ color: colors.secondary, fontSize: 12, marginTop: 4, lineHeight: 17 }}>
          {subtitle}
        </Text>
      </Card>
    </Pressable>
  );
}

export function StatCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: string;
}) {
  const { colors, radius, spacing } = useAppTheme();
  return (
    <Card
      style={{
        flexBasis: '31%',
        flexGrow: 1,
        alignItems: 'center',
        borderRadius: radius.md,
        padding: spacing.sm,
      }}
    >
      <Text
        style={{
          color: tone ?? colors.primary,
          fontSize: 18,
          fontWeight: '800',
          fontVariant: ['tabular-nums'],
        }}
      >
        {value}
      </Text>
      <Text style={{ color: colors.secondary, fontSize: 11.5, marginTop: 3 }}>{label}</Text>
    </Card>
  );
}

export function LanguageToggle() {
  // Top-bar language switching has been removed; users change language from Profile → Settings.
  return null;
}
