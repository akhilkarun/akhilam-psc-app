import { useLocalSearchParams } from 'expo-router';
import { CommunityEngagementScreen } from '../../../src/features/community/CommunityEngagementScreen';

export default function CommunityEngagementRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return <CommunityEngagementScreen communityId={id ?? ''} />;
}
