import { type ReactNode, useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  View,
} from 'react-native';
import { useAppTheme } from '../../../theme';
import { FormErrorMessage } from './FormErrorMessage';

export type FormInputProps = TextInputProps & {
  label: string;
  required?: boolean;
  helperText?: string;
  error?: string;
  leftAdornment?: ReactNode;
};

export function FormInput({
  label,
  required = false,
  helperText,
  error,
  leftAdornment,
  style,
  onFocus,
  onBlur,
  ...rest
}: FormInputProps) {
  const { dark, colors } = useAppTheme();
  const [focused, setFocused] = useState(false);

  const labelColor = dark ? colors.text : '#102A6B';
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
        {leftAdornment ? <View style={styles.leftAdornment}>{leftAdornment}</View> : null}
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={dark ? colors.slate500 : '#8A95A8'}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={[
            styles.input,
            { color: dark ? colors.text : '#102A6B' },
            style,
          ]}
          {...rest}
        />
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
    borderRadius: 13,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
  },
  leftAdornment: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
  },
  helper: {
    fontSize: 11,
    marginTop: 5,
  },
});
