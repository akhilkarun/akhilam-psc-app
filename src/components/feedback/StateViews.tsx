import { ActivityIndicator, Text, View } from 'react-native';
import { useAppTheme } from '../../theme';
import { Card, PrimaryButton } from '../ui/AppPrimitives';

export function LoadingState({ message = 'Loading content...' }: { message?: string }) {
  const { colors, spacing } = useAppTheme();
  return (
    <Card style={{ alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xl }}>
      <ActivityIndicator size="small" color={colors.primary} />
      <Text style={{ color: colors.secondary, fontSize: 12, fontWeight: '600' }}>{message}</Text>
    </Card>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const { colors, spacing } = useAppTheme();
  return (
    <Card style={{ gap: spacing.sm }}>
      <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>{title}</Text>
      <Text style={{ color: colors.secondary, fontSize: 11, lineHeight: 17 }}>{description}</Text>
      {actionLabel && onAction ? (
        <PrimaryButton label={actionLabel} onPress={onAction} style={{ marginTop: spacing.xs }} />
      ) : null}
    </Card>
  );
}

export function OfflineState({
  message = 'You are offline. Saved content remains available.',
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  const { colors, spacing } = useAppTheme();
  return (
    <Card style={{ backgroundColor: colors.warningBg, borderColor: colors.warningBorder, gap: spacing.sm }}>
      <Text style={{ color: colors.amber, fontSize: 12, fontWeight: '900' }}>Offline Mode</Text>
      <Text style={{ color: colors.secondary, fontSize: 11 }}>{message}</Text>
      {onRetry ? <PrimaryButton label="Retry" variant="secondary" onPress={onRetry} /> : null}
    </Card>
  );
}

export function ErrorState({
  title = 'Something went wrong',
  message = 'Could not load this section. Please retry.',
  onRetry,
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
}) {
  const { colors, spacing } = useAppTheme();
  return (
    <Card style={{ backgroundColor: colors.dangerBg, borderColor: colors.crimson, gap: spacing.sm }}>
      <Text style={{ color: colors.crimson, fontSize: 12, fontWeight: '900' }}>{title}</Text>
      <Text style={{ color: colors.secondary, fontSize: 11 }}>{message}</Text>
      {onRetry ? <PrimaryButton label="Retry" variant="danger" onPress={onRetry} /> : null}
    </Card>
  );
}
