import { useLocalSearchParams } from 'expo-router';
import { ExamDetailScreen } from '../../src/features/exams/ExamDetailScreen';

export default function ExamDetailRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return <ExamDetailScreen examId={id ?? ''} />;
}
