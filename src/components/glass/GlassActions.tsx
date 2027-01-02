import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useActionGuard } from '../../hooks/useActionGuard';
import { useAppTheme } from '../../theme';
import { AppText } from './AppText';

/**
 * AccentButton — Primary Liquid Glass 2026 button with 135° gradient
 * (#4F46E5 → #0E7490), pill radius, 48px touch target, and 0.96 press scale.
 */
export function AccentButton({
  label,
  onPress,
  disabled = false,
  loading = false,
  disableGuard = false,
  cooldownMs,
  icon,
  style,
}: {
  label: string;
  onPress: () => void | Promise<unknown>;
  disabled?: boolean;
  loading?: boolean;
  disableGuard?: boolean;
  cooldownMs?: number;
  icon?: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors, gradients, interaction, radius, shadows } = useAppTheme();
  const guard = useActionGuard({ enabled: !disableGuard, cooldownMs });
  const effectiveLoading = loading || guard.isPending;
  const isDisabled = disabled || effectiveLoading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: effectiveLoading }}
      disabled={isDisabled}
      onPress={() => {
        void guard.run(onPress);
      }}
      style={({ pressed }) => [
        styles.accentOuter,
        !isDisabled && shadows.accentGlow,
        {
          borderRadius: radius.button,
          opacity: isDisabled ? 0.52 : 1,
          transform: [{ scale: pressed && !isDisabled ? interaction.pressScale : 1 }],
        },
        style,
      ]}
    >
      <LinearGradient
        colors={gradients.primaryButton}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.accentInner, { borderRadius: radius.button }]}
      >
        {effectiveLoading ? <ActivityIndicator size="small" color={colors.onPrimary} /> : icon}
        <AppText variant="body" tone="inverse" style={{ fontWeight: '700' }}>
          {label}
        </AppText>
      </LinearGradient>
    </Pressable>
  );
}

/**
 * GlassButton — Secondary frosted pill button.
 */
export function GlassButton({
  label,
  onPress,
  disabled = false,
  loading = false,
  disableGuard = false,
  cooldownMs,
  icon,
  style,
}: {
  label: string;
  onPress: () => void | Promise<unknown>;
  disabled?: boolean;
  loading?: boolean;
  disableGuard?: boolean;
  cooldownMs?: number;
  icon?: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors, interaction, radius } = useAppTheme();
  const guard = useActionGuard({ enabled: !disableGuard, cooldownMs });
  const effectiveLoading = loading || guard.isPending;
  const isDisabled = disabled || effectiveLoading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: effectiveLoading }}
      disabled={isDisabled}
      onPress={() => {
        void guard.run(onPress);
      }}
      style={({ pressed }) => [
        styles.glassButton,
        {
          backgroundColor: colors.glassFillStrong,
          borderColor: colors.glassBorderSubtle,
          borderTopColor: colors.glassHighlight,
          borderRadius: radius.button,
          opacity: isDisabled ? 0.52 : 1,
          transform: [{ scale: pressed && !isDisabled ? interaction.pressScale : 1 }],
        },
        style,
      ]}
    >
      {effectiveLoading ? <ActivityIndicator size="small" color={colors.primary} /> : icon}
      <AppText variant="body" style={{ fontWeight: '700' }}>
        {label}
      </AppText>
    </Pressable>
  );
}

export function GlassPill({
  children,
  onPress,
  disableGuard = false,
  cooldownMs,
  style,
}: {
  children: ReactNode;
  onPress?: () => void | Promise<unknown>;
  disableGuard?: boolean;
  cooldownMs?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors, interaction, radius } = useAppTheme();
  const guard = useActionGuard({ enabled: !disableGuard && Boolean(onPress), cooldownMs });
  const baseStyle: ViewStyle = {
    backgroundColor: colors.glassFillStrong,
    borderColor: colors.glassBorderSubtle,
    borderTopColor: colors.glassHighlight,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 7,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  };

  if (!onPress) {
    return <View style={[baseStyle, style]}>{children}</View>;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ busy: guard.isPending }}
      disabled={guard.isPending}
      onPress={() => {
        void guard.run(onPress);
      }}
      style={({ pressed }) => [
        baseStyle,
        { transform: [{ scale: pressed ? interaction.pressScale : 1 }] },
        style,
      ]}
    >
      {children}
    </Pressable>
  );
}

export function QuickAccessTile({
  label,
  icon,
  tintBg,
  onPress,
  disableGuard = false,
  cooldownMs,
}: {
  label: string;
  icon: ReactNode;
  tintBg: string;
  onPress: () => void | Promise<unknown>;
  disableGuard?: boolean;
  cooldownMs?: number;
}) {
  const { colors, interaction, radius, shadows } = useAppTheme();
  const guard = useActionGuard({ enabled: !disableGuard, cooldownMs });

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ busy: guard.isPending }}
      disabled={guard.isPending}
      onPress={() => {
        void guard.run(onPress);
      }}
      style={({ pressed }) => [
        styles.qaTile,
        shadows.card,
        {
          backgroundColor: colors.glassFill,
          borderColor: colors.glassBorderSubtle,
          borderTopColor: colors.glassHighlight,
          borderRadius: radius.tile,
          transform: [{ scale: pressed ? interaction.pressScale : 1 }],
        },
      ]}
    >
      <View style={[styles.qaIcon, { backgroundColor: tintBg }]}>{icon}</View>
      <AppText variant="micro" numberOfLines={2} style={{ textAlign: 'center', fontWeight: '700' }}>
        {label}
      </AppText>
    </Pressable>
  );
}

export function VoiceOrb({
  icon,
  onPress,
  accessibilityLabel = 'Voice search',
  disableGuard = false,
  cooldownMs,
}: {
  icon: ReactNode;
  onPress: () => void | Promise<unknown>;
  accessibilityLabel?: string;
  disableGuard?: boolean;
  cooldownMs?: number;
}) {
  const { gradients, interaction, shadows } = useAppTheme();
  const guard = useActionGuard({ enabled: !disableGuard, cooldownMs });

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ busy: guard.isPending }}
      disabled={guard.isPending}
      onPress={() => {
        void guard.run(onPress);
      }}
      style={({ pressed }) => [
        shadows.accentGlow,
        {
          borderRadius: 999,
          transform: [{ scale: pressed ? interaction.orbPressScale : 1 }],
        },
      ]}
    >
      <LinearGradient
        colors={gradients.accent}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.voiceOrb}
      >
        {icon}
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  accentOuter: {
    overflow: 'hidden',
  },
  accentInner: {
    minHeight: 48,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  glassButton: {
    minHeight: 46,
    paddingHorizontal: 18,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  qaTile: {
    minHeight: 88,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  qaIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  voiceOrb: {
    width: 44,
    height: 44,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
