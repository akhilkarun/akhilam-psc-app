import { ScrollView, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { Card, PrimaryButton } from '../../components/ui/AppPrimitives';
import { screenHref } from '../../config/routes';
import { useAppTheme } from '../../theme';

export function FocusSessionScreen() {
  const router = useRouter();
  const { colors, radius, spacing } = useAppTheme();

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
      <Card style={{ alignItems: 'center', padding: 22 }}>
        <Text
          style={{
            color: colors.primary,
            backgroundColor: colors.badgeBg,
            borderRadius: radius.full,
            paddingHorizontal: 10,
            paddingVertical: 5,
            fontSize: 9,
            fontWeight: '900',
          }}
        >
          ACTIVE FOCUS SESSION
        </Text>
        <Text style={{ color: colors.primary, fontSize: 34, fontWeight: '900', marginTop: 12 }}>24:18</Text>
        <Text style={{ color: colors.secondary, fontSize: 11, marginTop: 5 }}>Kerala Renaissance</Text>
      </Card>

      <Card style={{ backgroundColor: colors.warningBg, borderColor: colors.warningBorder }}>
        <Text style={{ color: colors.saffron, fontSize: 12, fontWeight: '900' }}>
          Missed yesterday? Recovery Pack
        </Text>
        <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 6 }}>
          Complete a 10-question catch-up to protect your streak.
        </Text>
        <PrimaryButton
          label="Start 10-Min Catch-Up"
          onPress={() => router.push(screenHref('F5'))}
          style={{ marginTop: 12 }}
        />
      </Card>
    </ScrollView>
  );
}
