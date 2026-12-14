import { useLocalSearchParams } from 'expo-router';
import { CommunitySettingsAndModScreen } from '../../../src/features/community/CommunitySettingsAndModScreen';

export default function CommunityModerationRoute() {
  const { id, tab } = useLocalSearchParams<{ id?: string; tab?: string }>();
  return <CommunitySettingsAndModScreen communityId={id ?? ''} mode={tab === 'notifications' ? 'notifications' : 'moderation'} />;
}
