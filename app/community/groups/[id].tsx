import { useLocalSearchParams } from 'expo-router';
import { CommunityGroupFeedScreen } from '../../../src/features/community/CommunityGroupFeedScreen';

export default function CommunityGroupFeedRoute() {
  const { id, groupName } = useLocalSearchParams<{ id?: string; groupName?: string }>();
  return <CommunityGroupFeedScreen groupId={id ?? ''} groupName={groupName} />;
}
