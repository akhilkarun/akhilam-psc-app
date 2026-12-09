import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Card } from '../../components/ui/AppPrimitives';
import { screenHref } from '../../config/routes';
import { useAppTheme } from '../../theme';

const DEMO_ACCOUNTS = [
  { name: 'Akhil Krishnan', email: 'akhil.psc@gmail.com', primary: true },
  { name: 'Akhil K • Study Account', email: 'akhil.kerala2026@gmail.com', primary: false },
] as const;

export function GoogleSignInScreen() {
  const router = useRouter();
  const { colors, spacing } = useAppTheme();

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.xl, gap: 12 }}>
      <View style={{ alignItems: 'center' }}>
        <Text style={{ fontSize: 16, fontWeight: '900', color: colors.text }}>Choose a Google Account</Text>
        <Text style={{ fontSize: 11, color: colors.secondary, marginTop: 4 }}>
          to continue to AKHILAM PSC (Demo)
        </Text>
      </View>
      {DEMO_ACCOUNTS.map((account) => (
        <Pressable
          key={account.email}
          accessibilityRole="button"
          onPress={() => router.push(screenHref('B7'))}
        >
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View
              style={{
                width: 42,
                height: 42,
                borderRadius: 21,
                backgroundColor: account.primary ? colors.primary : colors.saffron,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ color: colors.onPrimary, fontWeight: '900' }}>AK</Text>
            </View>
            <View>
              <Text style={{ color: colors.text, fontWeight: '800', fontSize: 12 }}>{account.name}</Text>
              <Text style={{ color: colors.secondary, fontSize: 10 }}>{account.email}</Text>
            </View>
          </Card>
        </Pressable>
      ))}
    </ScrollView>
  );
}
