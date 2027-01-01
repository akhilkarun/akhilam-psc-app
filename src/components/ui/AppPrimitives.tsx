import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Image,
  type ImageSourcePropType,
  Pressable,
  type StyleProp,
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native';
import type { Href } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import { AppBackButton } from '../navigation/AppBackButton';

const BRAND_LOGO = require('../../../assets/logo.png') as ImageSourcePropType;

export function AppLogo({ size = 42 }: { size?: number }) {
  const { colors } = useAppTheme();
  return (
    <View
      accessibilityLabel="AKHILAM PSC"
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: colors.surfaceSolid,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        padding: Math.max(2, Math.round(size * 0.06)),
        borderWidth: 1,
        borderColor: colors.glassBorderSubtle,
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
 * Liquid Glass 2026 Card primitive — consumed across the app.
 */
export function Card({
  children,
  style,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors, radius, spacing, shadows } = useAppTheme();
  return (
    <View
      style={[
        {
          backgroundColor: colors.glassFill,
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

/**
 * Liquid Glass 2026 PrimaryButton — 135° gradient (#4F46E5 → #0E7490) pill button.
 */
export function PrimaryButton({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors, gradients, interaction, radius, shadows } = useAppTheme();
  const isDisabled = disabled || loading;

  const gradientColors =
    variant === 'danger'
      ? gradients.danger
      : variant === 'secondary'
        ? gradients.streak
        : gradients.primaryButton;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        {
          borderRadius: radius.button,
          overflow: 'hidden',
          opacity: isDisabled ? 0.52 : 1,
          transform: [{ scale: pressed && !isDisabled ? interaction.pressScale : 1 }],
        },
        !isDisabled && variant === 'primary' ? shadows.accentGlow : null,
        style,
      ]}
    >
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          minHeight: 48,
          borderRadius: radius.button,
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'row',
          gap: 8,
          paddingHorizontal: 18,
        }}
      >
        {loading ? <ActivityIndicator size="small" color={colors.onPrimary} /> : null}
        <Text
          style={{
            color: colors.onPrimary,
            fontWeight: '700',
            fontSize: 13.5,
            textAlign: 'center',
          }}
        >
          {label}
        </Text>
      </LinearGradient>
    </Pressable>
  );
}

/**
 * Liquid Glass 2026 AppHeader — frosted translucent top bar.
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
        minHeight: 62,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderBottomWidth: 1,
        borderBottomColor: colors.glassBorderSubtle,
        backgroundColor: colors.glassFillStrong,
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
        <AppLogo size={38} />
        <View style={{ flex: 1 }}>
          <Text numberOfLines={1} style={{ color: colors.ink, fontWeight: '800', fontSize: 14 }}>
            {title}
          </Text>
          {subtitle ? (
            <Text numberOfLines={1} style={{ color: colors.inkSecondary, fontSize: 11, marginTop: 1 }}>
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
  return <Text style={[{ color: colors.ink, fontWeight: '800', fontSize: 15 }, style]}>{children}</Text>;
}

export function ActionCard({
  title,
  subtitle,
  onPress,
  tone = 'primary',
}: {
  title: string;
  subtitle: string;
  onPress: () => void;
  tone?: 'primary' | 'saffron' | 'emerald';
}) {
  const { colors, interaction, radius, spacing } = useAppTheme();
  const border =
    tone === 'saffron' ? colors.streak : tone === 'emerald' ? colors.emerald : colors.primary;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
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
          borderLeftWidth: 4,
          borderLeftColor: border,
          borderRadius: radius.tile,
          minHeight: 88,
          padding: spacing.md,
        }}
      >
        <Text style={{ color: colors.ink, fontWeight: '800', fontSize: 12.5 }}>{title}</Text>
        <Text style={{ color: colors.inkSecondary, fontSize: 10.5, marginTop: 4 }}>{subtitle}</Text>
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
        borderRadius: radius.tile,
        padding: spacing.sm,
      }}
    >
      <Text
        style={{
          color: tone ?? colors.accentText,
          fontSize: 16,
          fontWeight: '800',
          fontVariant: ['tabular-nums'],
        }}
      >
        {value}
      </Text>
      <Text style={{ color: colors.inkSecondary, fontSize: 9.5, marginTop: 3 }}>{label}</Text>
    </Card>
  );
}

export function LanguageToggle() {
  const { colors, gradients, radius } = useAppTheme();
  const { language, setLanguage, t } = useTranslation();
  return (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: colors.glassFillStrong,
        borderRadius: radius.pill,
        padding: 3,
        borderWidth: 1,
        borderColor: colors.glassBorderSubtle,
        borderTopColor: colors.glassHighlight,
      }}
    >
      {(['ml', 'en'] as const).map((item) => {
        const selected = language === item;
        return (
          <Pressable
            key={item}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={
              item === 'ml' ? t('common.switchToMalayalam') : t('common.switchToEnglish')
            }
            onPress={() => setLanguage(item)}
            style={{ borderRadius: radius.pill, overflow: 'hidden' }}
          >
            {selected ? (
              <LinearGradient
                colors={gradients.primaryButton}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{ paddingHorizontal: 11, paddingVertical: 6, borderRadius: radius.pill }}
              >
                <Text style={{ color: '#FFFFFF', fontSize: 10.5, fontWeight: '700' }}>
                  {item === 'ml' ? 'മലയാളം' : 'EN'}
                </Text>
              </LinearGradient>
            ) : (
              <View style={{ paddingHorizontal: 11, paddingVertical: 6 }}>
                <Text style={{ color: colors.inkSecondary, fontSize: 10.5, fontWeight: '600' }}>
                  {item === 'ml' ? 'മലയാളം' : 'EN'}
                </Text>
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}
