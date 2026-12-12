import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { EmptyState } from '../../components/feedback/StateViews';
import { screenHref } from '../../config/routes';
import { useAppTheme } from '../../theme';

export function AiBilingualChatScreen() {
  const router = useRouter();
  const { spacing } = useAppTheme();

  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
      <EmptyState
        title="AI Chat Service Pending"
        description="The backend AI chat endpoints (/api/v1/ai/chat/*) are not yet available on the server."
        actionLabel="Back to AI Hub"
        onAction={() => router.replace(screenHref('I1'))}
      />
    </View>
  );
}
