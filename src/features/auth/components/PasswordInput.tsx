import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, type TextInputProps, View } from 'react-native';
import { useTranslation } from '../../../i18n';
import { useAppTheme } from '../../../theme';
import { EyeIcon } from './AuthIcons';
import { FormErrorMessage } from './FormErrorMessage';

export type PasswordInputProps = Omit<TextInputProps, 'secureTextEntry'> & {
  label: string;
  required?: boolean;
  helperText?: string;
  error?: string;
};

export function PasswordInput({
  label,
  required = false,
  helperText,
  error,
  onFocus,
  onBlur,
  style,
  ...rest
}: PasswordInputProps) {
  const { dark, colors } = useAppTheme();
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);

  const labelColor = dark ? colors.text : '#102A6B';
  const iconColor = focused ? '#1B439B' : dark ? colors.secondary : '#5B6B84';
  const borderColor = error
    ? colors.crimson
    : focused
      ? '#1B439B'
      : dark
        ? colors.border
        : '#DCE3EF';

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: labelColor }]}>
        {label}
        {required ? <Text style={{ color: colors.crimson }}> *</Text> : null}
      </Text>

      <View
        style={[
          styles.inputWrapper,
          {
            borderWidth: focused || error ? 1.5 : 1,
            borderColor,
            backgroundColor: dark ? colors.surface : '#F7F9FA',
          },
        ]}
      >
        <TextInput
          accessibilityLabel={label}
          secureTextEntry={!visible}
          autoCapitalize="none"
          autoCorrect={false}
          spellCheck={false}
          placeholderTextColor={dark ? colors.slate500 : '#8A95A8'}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={[styles.input, { color: dark ? colors.text : '#102A6B' }, style]}
          {...rest}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={visible ? t('auth.hidePassword') : t('auth.showPassword')}
          hitSlop={8}
          onPress={() => setVisible((prev) => !prev)}
          style={styles.toggleButton}
        >
          <EyeIcon visible={visible} color={iconColor} />
        </Pressable>
      </View>

      {helperText && !error ? (
        <Text style={[styles.helper, { color: dark ? colors.secondary : '#5B6B84' }]}>
          {helperText}
        </Text>
      ) : null}
      <FormErrorMessage message={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 7,
  },
  inputWrapper: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 13,
    paddingLeft: 15,
    paddingRight: 6,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
  },
  toggleButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  helper: {
    fontSize: 11,
    marginTop: 5,
  },
});
