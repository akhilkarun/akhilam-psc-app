import { useLocalSearchParams } from 'expo-router';
import { PyqPaperSetScreen } from '../../src/features/pyq/PyqPaperSetScreen';

export default function PyqPaperSetRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return <PyqPaperSetScreen paperId={id ?? ''} />;
}
