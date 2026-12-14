import { useLocalSearchParams } from 'expo-router';
import { CommunityMembersScreen } from '../../../src/features/community/CommunityMembersScreen';

export default function CommunityMembersRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return <CommunityMembersScreen communityId={id ?? ''} />;
}
