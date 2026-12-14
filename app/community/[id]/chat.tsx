import { useLocalSearchParams } from 'expo-router';
import { GroupChatRoomScreen } from '../../../src/features/community/GroupChatRoomScreen';

export default function GroupChatRoomRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return <GroupChatRoomScreen communityId={id ?? ''} />;
}
