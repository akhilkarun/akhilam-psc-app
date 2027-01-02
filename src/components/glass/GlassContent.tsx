import type { ReactNode } from 'react';
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppTheme } from '../../theme';
import { AppText } from './AppText';

export function ListRow({
  title,
  subtitle,
  left,
  right,
  onPress,
  style,
}: {
  title: string;
  subtitle?: string;
  left?: ReactNode;
  right?: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors, interaction, radius } = useAppTheme();
  const content = (
    <>
      {left}
      <View style={styles.rowBody}>
        <AppText variant="body" numberOfLines={2} style={{ fontWeight: '700' }}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" tone="secondary" numberOfLines={2}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {right}
    </>
  );

  const rowStyle: ViewStyle = {
    minHeight: 58,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.glassBorderSubtle,
    backgroundColor: colors.glassFill,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  };

  if (!onPress) {
    return <View style={[rowStyle, style]}>{content}</View>;
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        rowStyle,
        { transform: [{ scale: pressed ? interaction.pressScale : 1 }] },
        style,
      ]}
    >
      {content}
    </Pressable>
  );
}

export function ProgressBar({
  progress,
  height = 8,
  style,
}: {
  progress: number;
  height?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors, gradients } = useAppTheme();
  const clamped = Math.max(0, Math.min(100, progress));

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped) }}
      style={[
        styles.progressTrack,
        { height, backgroundColor: colors.slate100 },
        style,
      ]}
    >
      <LinearGradient
        colors={gradients.accent}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={{ width: `${clamped}%`, height: '100%', borderRadius: 999 }}
      />
    </View>
  );
}

export function Chip({
  label,
  active = false,
  onPress,
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
}) {
  const { colors, radius } = useAppTheme();
  const chipStyle: ViewStyle = {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: active ? colors.primary : colors.glassBorderSubtle,
    backgroundColor: active ? colors.badgeBg : colors.glassFillStrong,
  };

  if (!onPress) {
    return (
      <View style={chipStyle}>
        <AppText variant="micro" tone={active ? 'accent' : 'secondary'} style={{ fontWeight: '700' }}>
          {label}
        </AppText>
      </View>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={chipStyle}
    >
      <AppText variant="micro" tone={active ? 'accent' : 'secondary'} style={{ fontWeight: '700' }}>
        {label}
      </AppText>
    </Pressable>
  );
}

export function QuizOption({
  label,
  optionKey,
  selected = false,
  state = 'default',
  onPress,
}: {
  label: string;
  optionKey: string;
  selected?: boolean;
  state?: 'default' | 'correct' | 'wrong';
  onPress: () => void;
}) {
  const { colors, interaction, radius } = useAppTheme();
  const borderColor =
    state === 'correct'
      ? colors.emerald
      : state === 'wrong'
        ? colors.crimson
        : selected
          ? colors.primary
          : colors.glassBorderSubtle;
  const bg =
    state === 'correct'
      ? colors.successBg
      : state === 'wrong'
        ? colors.dangerBg
        : selected
          ? colors.indigoBg
          : colors.glassFill;

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.quizOption,
        {
          minHeight: interaction.quizTouchTarget,
          borderRadius: radius.lg,
          borderColor,
          backgroundColor: bg,
          transform: [{ scale: pressed ? interaction.pressScale : 1 }],
        },
      ]}
    >
      <View
        style={[
          styles.quizKey,
          {
            backgroundColor: selected || state !== 'default' ? borderColor : colors.slate100,
          },
        ]}
      >
        <AppText
          variant="caption"
          tone={selected || state !== 'default' ? 'inverse' : 'primary'}
          style={{ fontWeight: '800' }}
        >
          {optionKey}
        </AppText>
      </View>
      <AppText variant="body" style={{ flex: 1 }}>
        {label}
      </AppText>
    </Pressable>
  );
}

export function OfflineBanner({ message = 'Offline mode — showing cached content' }: { message?: string }) {
  const { colors, radius } = useAppTheme();
  return (
    <View
      accessibilityRole="alert"
      style={[
        styles.offlineBanner,
        {
          backgroundColor: colors.warningBg,
          borderColor: colors.warningBorder,
          borderRadius: radius.md,
        },
      ]}
    >
      <AppText variant="caption" tone="warning" style={{ fontWeight: '700' }}>
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  rowBody: {
    flex: 1,
    gap: 2,
  },
  progressTrack: {
    width: '100%',
    borderRadius: 999,
    overflow: 'hidden',
  },
  quizOption: {
    borderWidth: 1.5,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  quizKey: {
    width: 28,
    height: 28,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  offlineBanner: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
});
