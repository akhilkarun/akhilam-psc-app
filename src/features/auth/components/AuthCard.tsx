import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useAppTheme } from '../../../theme';

export function AuthCard({ children }: { children: ReactNode }) {
  const { dark, colors } = useAppTheme();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: dark ? colors.surface : '#FFFFFF',
          borderColor: dark ? colors.border : '#E6ECF5',
        },
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 26,
    borderWidth: 1,
    padding: 24,
    shadowColor: '#152746',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
});
