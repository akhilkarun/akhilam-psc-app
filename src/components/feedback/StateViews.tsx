import { ActivityIndicator, Text, View } from 'react-native';
import { AlertCircle, Inbox, WifiOff } from 'lucide-react-native';
import { useAppTheme } from '../../theme';
import { PrimaryButton } from '../ui/AppPrimitives';

export function LoadingState({ message = 'Loading content...' }: { message?: string }) {
  const { colors, spacing } = useAppTheme();
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={message}
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.sm,
        paddingVertical: spacing.xxl,
        paddingHorizontal: spacing.lg,
      }}
    >
      <ActivityIndicator size="small" color={colors.primary} />
      <Text style={{ color: colors.secondary, fontSize: 13.5, fontWeight: '500' }}>{message}</Text>
    </View>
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
  const { colors, radius, spacing } = useAppTheme();
  return (
    <View
      style={{
        alignItems: 'center',
        gap: spacing.sm,
        paddingVertical: spacing.xl,
        paddingHorizontal: spacing.lg,
        borderRadius: radius.lg,
        backgroundColor: colors.surfaceSubtle,
        borderWidth: 1,
        borderColor: colors.border,
      }}
    >
      <Inbox size={26} color={colors.textMuted} strokeWidth={1.6} />
      <Text style={{ color: colors.text, fontSize: 15, fontWeight: '700', textAlign: 'center' }}>
        {title}
      </Text>
      <Text
        style={{
          color: colors.secondary,
          fontSize: 13,
          lineHeight: 20,
          textAlign: 'center',
          maxWidth: 300,
        }}
      >
        {description}
      </Text>
      {actionLabel && onAction ? (
        <PrimaryButton
          label={actionLabel}
          onPress={onAction}
          style={{ marginTop: spacing.xs, minWidth: 160 }}
        />
      ) : null}
    </View>
  );
}

export function OfflineState({
  message = 'You are offline. Saved content remains available.',
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  const { colors, radius, spacing } = useAppTheme();
  return (
    <View
      style={{
        gap: spacing.sm,
        padding: spacing.lg,
        borderRadius: radius.lg,
        backgroundColor: colors.warningBg,
        borderWidth: 1,
        borderColor: colors.warningBorder,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <WifiOff size={18} color={colors.warning} strokeWidth={2} />
        <Text style={{ color: colors.warning, fontSize: 14, fontWeight: '700' }}>Offline Mode</Text>
      </View>
      <Text style={{ color: colors.text, fontSize: 13, lineHeight: 19 }}>{message}</Text>
      {onRetry ? <PrimaryButton label="Retry" variant="secondary" onPress={onRetry} /> : null}
    </View>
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
  const { colors, radius, spacing } = useAppTheme();
  return (
    <View
      style={{
        gap: spacing.sm,
        padding: spacing.lg,
        borderRadius: radius.lg,
        backgroundColor: colors.dangerBg,
        borderWidth: 1,
        borderColor: colors.dangerBorder,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <AlertCircle size={18} color={colors.danger} strokeWidth={2} />
        <Text style={{ color: colors.danger, fontSize: 14, fontWeight: '700' }}>{title}</Text>
      </View>
      <Text style={{ color: colors.text, fontSize: 13, lineHeight: 19 }}>{message}</Text>
      {onRetry ? <PrimaryButton label="Retry" variant="danger" onPress={onRetry} /> : null}
    </View>
  );
}
