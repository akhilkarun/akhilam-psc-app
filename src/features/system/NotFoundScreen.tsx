import { ScrollView, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { Card, PrimaryButton, SectionTitle } from '../../components/ui/AppPrimitives';
import { screenHref } from '../../config/routes';
import { useAppTheme } from '../../theme';

export function NotFoundScreen({ requestedRoute }: { requestedRoute?: string }) {
  const router = useRouter();
  const { colors, spacing } = useAppTheme();

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.xl, gap: 12, flexGrow: 1, justifyContent: 'center' }}>
      <Card style={{ gap: 10 }}>
        <Text style={{ color: colors.crimson, fontSize: 11, fontWeight: '900' }}>404 • PAGE NOT FOUND</Text>
        <SectionTitle>Screen not found</SectionTitle>
        <Text style={{ color: colors.secondary, fontSize: 12, lineHeight: 18 }}>
          {requestedRoute
            ? `The requested route "${requestedRoute}" does not match any screen in AKHILAM PSC.`
            : 'The requested page does not exist or may have moved.'}
        </Text>
        <PrimaryButton label="Go to Home Dashboard" onPress={() => router.replace(screenHref('C1'))} />
        <PrimaryButton
          label="Open Splash Screen"
          variant="secondary"
          onPress={() => router.replace(screenHref('A1'))}
        />
      </Card>
    </ScrollView>
  );
}
