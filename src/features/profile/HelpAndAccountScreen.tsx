import { Pressable, ScrollView, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { Card } from '../../components/ui/AppPrimitives';
import { screenHref } from '../../config/routes';
import { useAppStore } from '../../store/appStore';
import { useAppTheme } from '../../theme';

const ACCOUNT_ITEMS = [
  { label: 'Help Center & FAQs', action: 'none' },
  { label: 'Contact Student Support', action: 'none' },
  { label: 'Privacy Policy • DPDP Act', action: 'none' },
  { label: 'Terms of Service', action: 'none' },
  { label: 'Report a Technical Issue', action: 'none' },
  { label: 'Logout', action: 'logout', danger: true },
  { label: 'Delete Demo Account', action: 'reset', danger: true },
] as const;

export function HelpAndAccountScreen() {
  const router = useRouter();
  const { colors, spacing } = useAppTheme();
  const logoutDemo = useAppStore((state) => state.logoutDemo);
  const resetDemo = useAppStore((state) => state.resetDemo);

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
      {ACCOUNT_ITEMS.map((item) => (
        <Pressable
          key={item.label}
          accessibilityRole="button"
          onPress={() => {
            if (item.action === 'logout') {
              logoutDemo();
              router.push(screenHref('B1'));
            } else if (item.action === 'reset') {
              resetDemo();
            }
          }}
        >
          <Card style={{ padding: spacing.md, flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text
              style={{
                color: 'danger' in item && item.danger ? colors.crimson : colors.text,
                fontSize: 12,
                fontWeight: '700',
              }}
            >
              {item.label}
            </Text>
            <Text style={{ color: colors.secondary }}>→</Text>
          </Card>
        </Pressable>
      ))}
    </ScrollView>
  );
}
