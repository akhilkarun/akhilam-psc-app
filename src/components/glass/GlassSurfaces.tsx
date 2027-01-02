import type { ReactNode } from 'react';
import {
  Modal,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '../../theme';
import { AppBackButton } from '../navigation/AppBackButton';
import { AppText } from './AppText';

/**
 * GlassScreen — Liquid Glass 2026 screen container with subtle ambient
 * Indigo & Cyan glow orbs behind translucent glass cards.
 */
export function GlassScreen({
  children,
  style,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.screen, { backgroundColor: colors.canvas }, style]}>
      <LinearGradient
        pointerEvents="none"
        colors={[colors.ambientPrimary, 'transparent']}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.85, y: 0.45 }}
        style={styles.ambientTop}
      />
      <LinearGradient
        pointerEvents="none"
        colors={[colors.ambientCyan, 'transparent']}
        start={{ x: 0.9, y: 0.1 }}
        end={{ x: 0.2, y: 0.55 }}
        style={styles.ambientRight}
      />
      {children}
    </View>
  );
}

/**
 * GlassCard — Layered translucent surface with specular top highlight,
 * soft elevation shadow, and 26px Liquid Glass 2026 corner radius.
 */
export function GlassCard({
  children,
  strong = false,
  style,
}: {
  children: ReactNode;
  strong?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors, radius, spacing, shadows } = useAppTheme();
  return (
    <View
      style={[
        {
          backgroundColor: strong ? colors.glassFillStrong : colors.glassFill,
          borderRadius: radius.card,
          borderWidth: 1,
          borderColor: colors.glassBorderSubtle,
          borderTopColor: colors.glassHighlight,
          padding: spacing.lg,
        },
        shadows.glass,
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function GlassHeader({
  title,
  subtitle,
  onBack,
  showBack = false,
  right,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  showBack?: boolean;
  right?: ReactNode;
}) {
  const { colors, spacing } = useAppTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.header,
        {
          paddingTop: Math.max(insets.top, spacing.sm),
          paddingBottom: spacing.sm,
          paddingHorizontal: spacing.lg,
          backgroundColor: colors.glassFillStrong,
          borderBottomColor: colors.glassBorderSubtle,
        },
      ]}
    >
      <View style={styles.headerLeft}>
        {showBack ? <AppBackButton onPress={onBack} /> : null}
        <View style={styles.headerTitles}>
          <AppText variant="title" numberOfLines={1}>
            {title}
          </AppText>
          {subtitle ? (
            <AppText variant="caption" tone="secondary" numberOfLines={1}>
              {subtitle}
            </AppText>
          ) : null}
        </View>
      </View>
      {right ? <View style={styles.headerRight}>{right}</View> : null}
    </View>
  );
}

export function GlassSheet({
  visible,
  onClose,
  title,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
}) {
  const { colors, radius, spacing } = useAppTheme();
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close sheet"
        style={[styles.backdrop, { backgroundColor: colors.overlay }]}
        onPress={onClose}
      >
        <Pressable
          onPress={() => undefined}
          style={[
            styles.sheet,
            {
              backgroundColor: colors.glassFillStrong,
              borderTopLeftRadius: radius.nav,
              borderTopRightRadius: radius.nav,
              borderColor: colors.glassBorderSubtle,
              borderTopColor: colors.glassHighlight,
              paddingBottom: Math.max(insets.bottom, spacing.lg),
              paddingHorizontal: spacing.lg,
            },
          ]}
        >
          <View style={[styles.handle, { backgroundColor: colors.slate300 }]} />
          {title ? (
            <AppText variant="title" style={{ marginBottom: spacing.md }}>
              {title}
            </AppText>
          ) : null}
          {children}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

export function GlassModal({
  visible,
  onClose,
  title,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
}) {
  const { colors, radius, spacing, shadows } = useAppTheme();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close modal"
        style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}
        onPress={onClose}
      >
        <Pressable
          onPress={() => undefined}
          style={[
            styles.modalCard,
            shadows.glass,
            {
              backgroundColor: colors.surfaceSolid,
              borderRadius: radius.card,
              borderColor: colors.glassBorderSubtle,
              borderTopColor: colors.glassHighlight,
              padding: spacing.lg,
            },
          ]}
        >
          {title ? (
            <AppText variant="title" style={{ marginBottom: spacing.sm }}>
              {title}
            </AppText>
          ) : null}
          {children}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

export function GlassToast({
  message,
  variant = 'info',
  visible = true,
}: {
  message: string;
  variant?: 'success' | 'error' | 'warning' | 'info';
  visible?: boolean;
}) {
  const { colors, radius, shadows } = useAppTheme();
  if (!visible) return null;

  const accent =
    variant === 'success'
      ? colors.emerald
      : variant === 'error'
        ? colors.crimson
        : variant === 'warning'
          ? colors.amber
          : colors.primary;

  return (
    <View
      accessibilityRole="alert"
      style={[
        styles.toast,
        shadows.glass,
        {
          backgroundColor: colors.surfaceSolid,
          borderRadius: radius.lg,
          borderColor: colors.glassBorderSubtle,
          borderLeftColor: accent,
        },
      ]}
    >
      <AppText variant="bodySmall" style={{ fontWeight: '600' }}>
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  ambientTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 280,
  },
  ambientRight: {
    position: 'absolute',
    top: 40,
    right: 0,
    left: 0,
    height: 260,
  },
  header: {
    minHeight: 62,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  headerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minWidth: 0,
  },
  headerTitles: {
    flex: 1,
    minWidth: 0,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    borderWidth: 1,
    paddingTop: 10,
  },
  handle: {
    width: 42,
    height: 4,
    borderRadius: 999,
    alignSelf: 'center',
    marginBottom: 14,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    borderWidth: 1,
  },
  toast: {
    borderWidth: 1,
    borderLeftWidth: 4,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
});
