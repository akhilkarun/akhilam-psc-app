import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from '../../../i18n';
import { useAppTheme } from '../../../theme';

export function GoogleSignInButton({
  onPress,
  loading = false,
  disabled = false,
}: {
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
}) {
  const { dark, colors } = useAppTheme();
  const { t } = useTranslation();
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('auth.googleAccessibilityLabel')}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: pressed
            ? dark
              ? colors.slate100
              : '#F4F7FC'
            : dark
              ? colors.surface
              : '#FFFFFF',
          borderColor: pressed
            ? '#1B439B'
            : dark
              ? colors.border
              : '#DCE3EF',
          opacity: isDisabled ? 0.55 : 1,
        },
      ]}
    >
      <View style={styles.contentGroup}>
        {loading ? (
          <ActivityIndicator size="small" color="#1B439B" />
        ) : (
          <View style={styles.googleBadge}>
            <View
              style={[
                styles.googleInner,
                { backgroundColor: dark ? colors.surface : '#FFFFFF' },
              ]}
            >
              <Text style={styles.googleLetter}>G</Text>
            </View>
          </View>
        )}
        <Text style={[styles.label, { color: dark ? colors.text : '#102A6B' }]}>
          {t('auth.continueWithGoogle')}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 54,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    shadowColor: '#102A6B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 1,
  },
  contentGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  googleBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderTopColor: '#EA4335',
    borderLeftColor: '#FBBC05',
    borderBottomColor: '#34A853',
    borderRightColor: '#4285F4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleInner: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleLetter: {
    color: '#4285F4',
    fontWeight: '900',
    fontSize: 12,
    lineHeight: 15,
  },
  label: {
    fontWeight: '600',
    fontSize: 14,
    letterSpacing: 0.1,
  },
});
