import { ScrollView, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { Card, PrimaryButton } from '../../components/ui/AppPrimitives';
import { screenHref } from '../../config/routes';
import { useAppTheme } from '../../theme';

export function SystemStatesScreen() {
  const router = useRouter();
  const { colors, spacing } = useAppTheme();

  const states = [
    { title: 'Loading', subtitle: 'Initializing local content...', color: colors.primary },
    { title: 'Empty', subtitle: 'No downloaded papers yet.', color: colors.secondary },
    {
      title: 'Offline',
      subtitle: 'You are offline. Saved content remains available.',
      color: colors.amber,
    },
    { title: 'Error', subtitle: 'Could not load this section. Please retry.', color: colors.crimson },
  ] as const;

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
      {states.map((item) => (
        <Card key={item.title}>
          <Text style={{ color: item.color, fontSize: 12, fontWeight: '900' }}>{item.title} State</Text>
          <Text style={{ color: colors.secondary, fontSize: 11, marginTop: 6 }}>{item.subtitle}</Text>
          {item.title === 'Error' ? (
            <PrimaryButton
              label="Retry"
              onPress={() => router.push(screenHref('C1'))}
              style={{ marginTop: 10 }}
            />
          ) : null}
        </Card>
      ))}
    </ScrollView>
  );
}
