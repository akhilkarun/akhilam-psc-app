import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from '../../../i18n';
import { useAppTheme } from '../../../theme';

export function OnboardingStepBar({
  step,
  hint,
}: {
  step: 1 | 2;
  hint: string;
}) {
  const { dark, colors, spacing } = useAppTheme();
  const { t } = useTranslation();

  return (
    <View style={[styles.container, { paddingHorizontal: spacing.lg }]}>
      <View style={styles.trackRow}>
        <View style={[styles.segment, { backgroundColor: '#1B439B' }]} />
        <View
          style={[
            styles.segment,
            { backgroundColor: step === 2 ? '#1B439B' : dark ? colors.slate200 : '#DCE3EC' },
          ]}
        />
      </View>
      <Text style={[styles.caption, { color: colors.secondary }]}>
        <Text style={{ color: dark ? colors.text : '#102A6B', fontWeight: '800' }}>
          {t('onboarding.stepOfTwo')} {step} {t('onboarding.ofWord')}
        </Text>{' '}
        · {hint}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 12,
    paddingBottom: 6,
  },
  trackRow: {
    flexDirection: 'row',
    gap: 8,
  },
  segment: {
    flex: 1,
    height: 4,
    borderRadius: 999,
  },
  caption: {
    fontSize: 11.5,
    marginTop: 7,
  },
});
