import { Text, View } from 'react-native';
import { useAppTheme } from '../../../theme';

export function FormErrorMessage({ message }: { message?: string }) {
  const { colors, radius, spacing } = useAppTheme();
  if (!message) return null;

  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        marginTop: 5,
      }}
    >
      <View
        style={{
          width: 14,
          height: 14,
          borderRadius: radius.full,
          backgroundColor: colors.crimson,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text style={{ color: colors.onPrimary, fontSize: 9, fontWeight: '900' }}>!</Text>
      </View>
      <Text style={{ color: colors.crimson, fontSize: 11, fontWeight: '600', flex: 1 }}>
        {message}
      </Text>
    </View>
  );
}
