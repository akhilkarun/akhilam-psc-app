import { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { PrimaryButton } from '../../../components/ui/AppPrimitives';
import { useTranslation } from '../../../i18n';
import { useAppTheme } from '../../../theme';
import { FormErrorMessage } from './FormErrorMessage';

type LegalDocKind = 'terms' | 'privacy' | null;

export function TermsCheckbox({
  checked,
  onToggle,
  error,
}: {
  checked: boolean;
  onToggle: () => void;
  error?: string;
}) {
  const { dark, colors, radius, spacing } = useAppTheme();
  const { t } = useTranslation();
  const [activeDoc, setActiveDoc] = useState<LegalDocKind>(null);

  const modalTitle =
    activeDoc === 'terms'
      ? t('auth.termsModalTitle')
      : activeDoc === 'privacy'
        ? t('auth.privacyModalTitle')
        : '';
  const modalBody =
    activeDoc === 'terms'
      ? t('auth.termsModalBody')
      : activeDoc === 'privacy'
        ? t('auth.privacyModalBody')
        : '';

  return (
    <View style={{ marginBottom: 18 }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm }}>
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked }}
          accessibilityLabel={t('auth.termsAccessibilityLabel')}
          onPress={onToggle}
          hitSlop={6}
          style={{
            width: 22,
            height: 22,
            borderRadius: 6,
            borderWidth: 1.5,
            borderColor: error ? colors.crimson : checked ? '#1B439B' : '#CBD5E1',
            backgroundColor: checked ? '#1B439B' : colors.surface,
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: 1,
          }}
        >
          {checked ? (
            <Text style={{ color: colors.onPrimary, fontSize: 12, fontWeight: '900' }}>✓</Text>
          ) : null}
        </Pressable>

        <Text
          style={{
            flex: 1,
            color: dark ? colors.secondary : '#5B6B84',
            fontSize: 12,
            lineHeight: 19,
          }}
        >
          {t('auth.termsPrefix')}
          <Text
            accessibilityRole="link"
            onPress={() => setActiveDoc('terms')}
            style={{
              color: dark ? colors.cobalt : '#1B439B',
              fontWeight: '700',
              textDecorationLine: 'underline',
            }}
          >
            {t('auth.termsLink')}
          </Text>
          {t('auth.termsMiddle')}
          <Text
            accessibilityRole="link"
            onPress={() => setActiveDoc('privacy')}
            style={{
              color: dark ? colors.cobalt : '#1B439B',
              fontWeight: '700',
              textDecorationLine: 'underline',
            }}
          >
            {t('auth.privacyLink')}
          </Text>
          {t('auth.termsSuffix')}
        </Text>
      </View>

      <FormErrorMessage message={error} />

      <Modal
        transparent
        visible={activeDoc !== null}
        animationType="fade"
        onRequestClose={() => setActiveDoc(null)}
      >
        <Pressable
          onPress={() => setActiveDoc(null)}
          style={{
            flex: 1,
            backgroundColor: colors.overlay,
            justifyContent: 'center',
            padding: spacing.lg,
          }}
        >
          <Pressable
            onPress={() => undefined}
            style={{
              backgroundColor: colors.surface,
              borderRadius: radius.xl,
              padding: spacing.xl,
              maxHeight: '80%',
              maxWidth: 520,
              width: '100%',
              alignSelf: 'center',
              gap: spacing.md,
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: colors.text, fontSize: 16, fontWeight: '800', flex: 1 }}>
                {modalTitle}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('common.close')}
                onPress={() => setActiveDoc(null)}
                hitSlop={8}
              >
                <Text style={{ color: colors.secondary, fontSize: 16, fontWeight: '700' }}>✕</Text>
              </Pressable>
            </View>

            <ScrollView style={{ maxHeight: 320 }}>
              <Text style={{ color: colors.secondary, fontSize: 13, lineHeight: 20 }}>
                {modalBody}
              </Text>
            </ScrollView>

            <PrimaryButton label={t('common.close')} onPress={() => setActiveDoc(null)} />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
