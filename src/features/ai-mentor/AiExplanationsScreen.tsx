import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { EmptyState } from '../../components/feedback/StateViews';
import { screenHref } from '../../config/routes';
import { useAppTheme } from '../../theme';

export function AiExplanationsScreen() {
  const router = useRouter();
  const { spacing } = useAppTheme();

  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
      <EmptyState
        title="AI Explanations Pending"
        description="The backend AI explanation endpoints (/api/v1/ai/explain, /api/v1/ai/generate) are not yet available on the server."
        actionLabel="Practice Question Bank"
        onAction={() => router.replace(screenHref('F1'))}
      />
    </View>
  );
}
