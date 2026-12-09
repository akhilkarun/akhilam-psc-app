import { Text, View } from 'react-native';
import { type TranslationKey, useTranslation } from '../../../i18n';
import { useAppTheme } from '../../../theme';
import { getPasswordStrength } from '../validation/authValidation';

const STRENGTH_KEYS: Record<0 | 1 | 2 | 3 | 4, TranslationKey> = {
  0: 'auth.strengthVeryWeak',
  1: 'auth.strengthWeak',
  2: 'auth.strengthFair',
  3: 'auth.strengthGood',
  4: 'auth.strengthStrong',
};

export function PasswordStrengthMeter({ password }: { password: string }) {
  const { colors, radius, spacing } = useAppTheme();
  const { t } = useTranslation();
  const { score, checks } = getPasswordStrength(password);

  const barColor =
    score <= 1
      ? colors.crimson
      : score === 2
        ? colors.amber
        : score === 3
          ? '#1B439B'
          : colors.emerald;

  const rules: readonly { ok: boolean; key: TranslationKey }[] = [
    { ok: checks.minLength, key: 'auth.ruleMinLength' },
    { ok: checks.uppercase, key: 'auth.ruleUppercase' },
    { ok: checks.lowercase, key: 'auth.ruleLowercase' },
    { ok: checks.number, key: 'auth.ruleNumber' },
    { ok: checks.special, key: 'auth.ruleSpecial' },
  ];

  return (
    <View
      style={{
        backgroundColor: colors.slate100,
        borderRadius: radius.md,
        padding: spacing.md,
        marginTop: -6,
        marginBottom: 16,
        gap: 6,
      }}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ color: colors.secondary, fontSize: 10, fontWeight: '700' }}>
          {t('auth.passwordStrengthTitle')}
        </Text>
        <Text style={{ color: barColor, fontSize: 10, fontWeight: '800' }}>
          {t(STRENGTH_KEYS[score])}
        </Text>
      </View>

      <View style={{ flexDirection: 'row', gap: 4 }}>
        {[1, 2, 3, 4].map((step) => (
          <View
            key={step}
            style={{
              flex: 1,
              height: 5,
              borderRadius: radius.full,
              backgroundColor: score >= step ? barColor : colors.slate300,
            }}
          />
        ))}
      </View>

      <View style={{ marginTop: 4, gap: 4 }}>
        {rules.map((rule) => (
          <View key={rule.key} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View
              style={{
                width: 14,
                height: 14,
                borderRadius: 7,
                backgroundColor: rule.ok ? colors.emerald : colors.slate300,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {rule.ok ? (
                <Text style={{ color: colors.onPrimary, fontSize: 9, fontWeight: '900' }}>✓</Text>
              ) : null}
            </View>
            <Text
              style={{
                color: rule.ok ? colors.text : colors.secondary,
                fontSize: 10,
                fontWeight: rule.ok ? '700' : '500',
              }}
            >
              {t(rule.key)}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
