import { useLocalSearchParams } from 'expo-router';
import { TopicHubScreen } from '../../src/features/exams/TopicHubScreen';

export default function TopicHubRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return <TopicHubScreen topicId={id ?? ''} />;
}
