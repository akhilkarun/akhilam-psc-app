import type { ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  type TextInputProps,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppTheme } from '../../theme';
import { AppText } from './AppText';

export function GlassTextField({
  label,
  error,
  left,
  right,
  ...rest
}: TextInputProps & {
  label?: string;
  error?: string;
  left?: ReactNode;
  right?: ReactNode;
}) {
  const { colors, radius } = useAppTheme();
  return (
    <View style={styles.fieldWrap}>
      {label ? (
        <AppText variant="caption" style={{ fontWeight: '700', marginBottom: 5 }}>
          {label}
        </AppText>
      ) : null}
      <View
        style={[
          styles.fieldBox,
          {
            backgroundColor: colors.glassFillStrong,
            borderColor: error ? colors.crimson : colors.glassBorderSubtle,
            borderRadius: radius.md,
          },
        ]}
      >
        {left}
        <TextInput
          placeholderTextColor={colors.slate500}
          {...rest}
          style={[styles.input, { color: colors.ink }, rest.style]}
        />
        {right}
      </View>
      {error ? (
        <AppText variant="micro" tone="danger" style={{ marginTop: 4 }}>
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Search...',
  left,
  right,
}: {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  left?: ReactNode;
  right?: ReactNode;
}) {
  const { colors, radius } = useAppTheme();
  return (
    <View
      style={[
        styles.searchBar,
        {
          backgroundColor: colors.glassFillStrong,
          borderColor: colors.glassBorderSubtle,
          borderTopColor: colors.glassHighlight,
          borderRadius: radius.pill,
        },
      ]}
    >
      {left}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.slate500}
        style={[styles.input, { color: colors.ink }]}
      />
      {right}
    </View>
  );
}

export function GlassToggle({
  value,
  onValueChange,
  accessibilityLabel,
}: {
  value: boolean;
  onValueChange: (next: boolean) => void;
  accessibilityLabel?: string;
}) {
  const { gradients } = useAppTheme();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={accessibilityLabel}
      onPress={() => onValueChange(!value)}
      style={styles.toggleHit}
    >
      {value ? (
        <LinearGradient
          colors={gradients.accent}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.toggleTrack, styles.toggleOn]}
        >
          <View style={styles.toggleThumb} />
        </LinearGradient>
      ) : (
        <View style={[styles.toggleTrack, styles.toggleOff]}>
          <View style={styles.toggleThumb} />
        </View>
      )}
    </Pressable>
  );
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly { label: string; value: T }[];
  value: T;
  onChange: (next: T) => void;
}) {
  const { colors, radius } = useAppTheme();
  return (
    <View
      style={[
        styles.segmentTrack,
        {
          backgroundColor: colors.slate100,
          borderColor: colors.glassBorderSubtle,
          borderRadius: radius.pill,
        },
      ]}
    >
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onChange(opt.value)}
            style={[
              styles.segmentItem,
              {
                borderRadius: radius.pill,
                backgroundColor: selected ? colors.surfaceSolid : 'transparent',
              },
            ]}
          >
            <AppText
              variant="caption"
              tone={selected ? 'accent' : 'secondary'}
              style={{ fontWeight: selected ? '800' : '600' }}
            >
              {opt.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  fieldWrap: {
    width: '100%',
  },
  fieldBox: {
    minHeight: 48,
    borderWidth: 1,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchBar: {
    minHeight: 46,
    borderWidth: 1,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 8,
  },
  toggleHit: {
    minWidth: 48,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleTrack: {
    width: 48,
    height: 28,
    borderRadius: 14,
    padding: 3,
    justifyContent: 'center',
  },
  toggleOn: {
    alignItems: 'flex-end',
  },
  toggleOff: {
    backgroundColor: 'rgba(148,163,184,0.38)',
    alignItems: 'flex-start',
  },
  toggleThumb: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FFFFFF',
  },
  segmentTrack: {
    flexDirection: 'row',
    borderWidth: 1,
    padding: 3,
    gap: 2,
  },
  segmentItem: {
    flex: 1,
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
});
