import { useLocalSearchParams } from 'expo-router';
import { PscAlertAiAssistantScreen } from '../../../src/features/dashboard/PscAlertAiAssistantScreen';

export default function PscAlertAiAssistantRoute() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return <PscAlertAiAssistantScreen alertId={id ?? ''} />;
}
