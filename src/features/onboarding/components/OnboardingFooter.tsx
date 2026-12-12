import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '../../../theme';

export function OnboardingFooter({
  summaryLabel,
  summaryValue,
  buttonLabel,
  loading = false,
  disabled = false,
  onPress,
}: {
  summaryLabel: string;
  summaryValue: string;
  buttonLabel: string;
  loading?: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  const { dark, colors, spacing } = useAppTheme();
  const isDisabled = disabled || loading;

  return (
    <View
      style={[
        styles.footer,
        {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          paddingHorizontal: spacing.md,
          paddingVertical: 12,
        },
      ]}
    >
      <View style={styles.summaryCol}>
        <Text numberOfLines={1} style={[styles.summaryLabel, { color: colors.secondary }]}>
          {summaryLabel}
        </Text>
        <Text
          numberOfLines={1}
          style={[styles.summaryValue, { color: dark ? colors.text : '#102A6B' }]}
        >
          {summaryValue}
        </Text>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={buttonLabel}
        accessibilityState={{ disabled: isDisabled, busy: loading }}
        disabled={isDisabled}
        onPress={onPress}
        style={({ pressed }) => [
          styles.button,
          { opacity: isDisabled ? 0.6 : pressed ? 0.86 : 1 },
        ]}
      >
        {loading ? <ActivityIndicator size="small" color="#FFFFFF" /> : null}
        <Text style={styles.buttonText}>{buttonLabel}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    borderTopWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  summaryCol: {
    flex: 1,
    minWidth: 0,
  },
  summaryLabel: {
    fontSize: 9.5,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  summaryValue: {
    fontSize: 12.5,
    fontWeight: '800',
    marginTop: 2,
  },
  button: {
    minHeight: 46,
    borderRadius: 12,
    backgroundColor: '#1B439B',
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },
});
