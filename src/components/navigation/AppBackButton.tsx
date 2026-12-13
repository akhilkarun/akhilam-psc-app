import { useCallback, useRef } from 'react';
import { I18nManager, Pressable, type StyleProp, StyleSheet, type ViewStyle } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { ArrowLeft, ArrowRight } from 'lucide-react-native';
import { useTranslation } from '../../i18n';
import { useAuthStore } from '../../stores/authStore';
import { useAppTheme } from '../../theme';

export type AppBackButtonProps = {
  onPress?: () => void;
  fallbackHref?: Href;
  accessibilityLabel?: string;
  variant?: 'default' | 'onDark';
  style?: StyleProp<ViewStyle>;
};

export function AppBackButton({
  onPress,
  fallbackHref,
  accessibilityLabel,
  variant = 'default',
  style,
}: AppBackButtonProps) {
  const router = useRouter();
  const { dark, colors } = useAppTheme();
  const { language } = useTranslation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const lockRef = useRef(false);

  const handlePress = useCallback(() => {
    if (lockRef.current) return;
    lockRef.current = true;
    setTimeout(() => {
      lockRef.current = false;
    }, 350);

    if (onPress) {
      onPress();
      return;
    }

    if (router.canGoBack()) {
      router.back();
      return;
    }

    const target: Href = fallbackHref ?? ((isAuthenticated ? '/C1' : '/login') as Href);
    router.replace(target);
  }, [fallbackHref, isAuthenticated, onPress, router]);

  const isRtl = I18nManager.isRTL;
  const Icon = isRtl ? ArrowRight : ArrowLeft;
  const resolvedLabel =
    accessibilityLabel ?? (language === 'ml' ? 'തിരികെ പോവുക' : 'Go back');

  const isOnDark = variant === 'onDark';
  const bg = isOnDark
    ? 'rgba(255, 255, 255, 0.16)'
    : dark
      ? colors.slate100
      : '#EEF4FF';
  const borderColor = isOnDark
    ? 'rgba(255, 255, 255, 0.28)'
    : dark
      ? colors.border
      : '#D6E2FF';
  const iconColor = isOnDark ? '#FFFFFF' : dark ? colors.text : colors.primary;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={resolvedLabel}
      hitSlop={6}
      onPress={handlePress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: bg,
          borderColor,
          opacity: pressed ? 0.78 : 1,
          transform: [{ scale: pressed ? 0.94 : 1 }],
        },
        style,
      ]}
    >
      <Icon size={20} color={iconColor} strokeWidth={2.3} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 1,
  },
});
