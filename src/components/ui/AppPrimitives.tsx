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
import { useTranslation } from '../../i18n';
import { useAppStore } from '../../store/appStore';
import { useAppTheme } from '../../theme';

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
        backgroundColor: colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        padding: Math.max(2, Math.round(size * 0.06)),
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
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: colors.border,
          padding: spacing.lg,
        },
        shadows.card,
        style,
      ]}
    >
      {children}
    </View>
  );
}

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
  const { colors, radius, spacing } = useAppTheme();
  const background =
    variant === 'danger'
      ? colors.crimson
      : variant === 'secondary'
        ? colors.saffron
        : colors.primary;
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        {
          minHeight: 48,
          borderRadius: radius.md,
          backgroundColor: background,
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'row',
          gap: spacing.sm,
          paddingHorizontal: spacing.lg,
          opacity: isDisabled ? 0.55 : pressed ? 0.82 : 1,
        },
        style,
      ]}
    >
      {loading ? <ActivityIndicator size="small" color={colors.onPrimary} /> : null}
      <Text style={{ color: colors.onPrimary, fontWeight: '800', fontSize: 13, textAlign: 'center' }}>
        {label}
      </Text>
    </Pressable>
  );
}

export function AppHeader({
  title,
  subtitle,
  onBack,
  right,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  right?: ReactNode;
}) {
  const { colors, spacing } = useAppTheme();
  return (
    <View
      style={{
        minHeight: 64,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        backgroundColor: colors.surface,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, gap: spacing.sm }}>
        {onBack ? (
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: colors.border,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ fontSize: 18, color: colors.text }}>←</Text>
          </Pressable>
        ) : null}
        <AppLogo size={38} />
        <View style={{ flex: 1 }}>
          <Text numberOfLines={1} style={{ color: colors.text, fontWeight: '800', fontSize: 13 }}>
            {title}
          </Text>
          {subtitle ? (
            <Text numberOfLines={1} style={{ color: colors.secondary, fontSize: 10, marginTop: 2 }}>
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
  return <Text style={[{ color: colors.text, fontWeight: '800', fontSize: 14 }, style]}>{children}</Text>;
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
  const { colors, spacing } = useAppTheme();
  const border =
    tone === 'saffron' ? colors.saffron : tone === 'emerald' ? colors.emerald : colors.primary;
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={{ flexBasis: '48%', flexGrow: 1 }}>
      <Card style={{ borderLeftWidth: 4, borderLeftColor: border, minHeight: 86, padding: spacing.md }}>
        <Text style={{ color: colors.text, fontWeight: '800', fontSize: 12 }}>{title}</Text>
        <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 4 }}>{subtitle}</Text>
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
  const { colors, spacing } = useAppTheme();
  return (
    <Card style={{ flexBasis: '31%', flexGrow: 1, alignItems: 'center', padding: spacing.sm }}>
      <Text style={{ color: tone ?? colors.primary, fontSize: 16, fontWeight: '900' }}>{value}</Text>
      <Text style={{ color: colors.secondary, fontSize: 9, marginTop: 3 }}>{label}</Text>
    </Card>
  );
}

export function LanguageToggle() {
  const { dark, colors, radius } = useAppTheme();
  const { language, setLanguage, t } = useTranslation();
  return (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: dark ? colors.slate100 : '#FFFFFF',
        borderRadius: radius.full,
        padding: 3,
        borderWidth: 1,
        borderColor: dark ? colors.border : '#DCE3EF',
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
            style={{
              paddingHorizontal: 11,
              paddingVertical: 6,
              borderRadius: radius.full,
              backgroundColor: selected ? '#1B439B' : 'transparent',
            }}
          >
            <Text
              style={{
                color: selected ? '#FFFFFF' : dark ? colors.secondary : '#5B6B84',
                fontSize: 10,
                fontWeight: selected ? '700' : '600',
              }}
            >
              {item === 'ml' ? 'മലയാളം' : 'EN'}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
