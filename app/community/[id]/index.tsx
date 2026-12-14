import { useLocalSearchParams } from 'expo-router';
import { CommunityDetailScreen } from '../../../src/features/community/CommunityDetailScreen';

export default function CommunityDetailRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return <CommunityDetailScreen communityId={id ?? ''} />;
}
