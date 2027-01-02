import { useLocalSearchParams } from 'expo-router';
import { SubjectDetailScreen } from '../../src/features/exams/SubjectDetailScreen';

export default function SubjectDetailRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return <SubjectDetailScreen subjectId={typeof id === 'string' ? id : ''} />;
}
