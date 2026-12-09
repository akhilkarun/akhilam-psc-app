import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useTranslation } from '../../../i18n';
import { useAppTheme } from '../../../theme';
import { FormErrorMessage } from './FormErrorMessage';

export type SelectOption = {
  value: string;
  label: string;
  subtitle?: string;
};

export function SelectDropdownModal({
  label,
  required = false,
  placeholder,
  options,
  selectedValue,
  onSelect,
  searchable = false,
  searchPlaceholder = 'Search...',
  error,
}: {
  label: string;
  required?: boolean;
  placeholder: string;
  options: readonly SelectOption[];
  selectedValue: string;
  onSelect: (value: string) => void;
  searchable?: boolean;
  searchPlaceholder?: string;
  error?: string;
}) {
  const { dark, colors, radius, spacing } = useAppTheme();
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const selectedOption = options.find((opt) => opt.value === selectedValue);

  const filteredOptions = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return options;
    return options.filter((opt) =>
      `${opt.label} ${opt.subtitle ?? ''}`.toLowerCase().includes(trimmed),
    );
  }, [options, query]);

  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={{ color: dark ? colors.text : '#102A6B', fontSize: 13, fontWeight: '600', marginBottom: 7 }}>
        {label}
        {required ? <Text style={{ color: colors.crimson }}> *</Text> : null}
      </Text>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={() => {
          setQuery('');
          setOpen(true);
        }}
        style={{
          minHeight: 50,
          borderWidth: error ? 1.5 : 1,
          borderColor: error ? colors.crimson : dark ? colors.border : '#DCE3EF',
          borderRadius: 13,
          backgroundColor: dark ? colors.surface : '#F7F9FA',
          paddingHorizontal: 15,
          paddingVertical: 12,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: spacing.sm,
        }}
      >
        <Text
          numberOfLines={1}
          style={{
            flex: 1,
            color: selectedOption ? (dark ? colors.text : '#102A6B') : dark ? colors.slate500 : '#8A95A8',
            fontSize: 14,
            fontWeight: selectedOption ? '600' : '400',
          }}
        >
          {selectedOption
            ? selectedOption.subtitle
              ? `${selectedOption.label} (${selectedOption.subtitle})`
              : selectedOption.label
            : placeholder}
        </Text>
        <Text style={{ color: colors.secondary, fontSize: 12, fontWeight: '700' }}>▾</Text>
      </Pressable>

      <FormErrorMessage message={error} />

      <Modal transparent visible={open} animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable
          onPress={() => setOpen(false)}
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
              padding: spacing.lg,
              maxHeight: '78%',
              maxWidth: 480,
              width: '100%',
              alignSelf: 'center',
              gap: spacing.sm,
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: colors.text, fontSize: 15, fontWeight: '800', flex: 1 }}>
                {label}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('common.closeSelector')}
                onPress={() => setOpen(false)}
                hitSlop={8}
              >
                <Text style={{ color: colors.secondary, fontSize: 16, fontWeight: '700' }}>✕</Text>
              </Pressable>
            </View>

            {searchable ? (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: spacing.sm,
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: radius.md,
                  backgroundColor: colors.canvas,
                  paddingHorizontal: spacing.md,
                  minHeight: 42,
                }}
              >
                <Text style={{ color: colors.secondary, fontSize: 12 }}>🔍</Text>
                <TextInput
                  accessibilityLabel={searchPlaceholder}
                  value={query}
                  onChangeText={setQuery}
                  placeholder={searchPlaceholder}
                  placeholderTextColor={colors.slate500}
                  style={{ flex: 1, color: colors.text, fontSize: 13 }}
                />
              </View>
            ) : null}

            <ScrollView style={{ maxHeight: 340 }} keyboardShouldPersistTaps="handled">
              {filteredOptions.length === 0 ? (
                <Text style={{ color: colors.secondary, fontSize: 12, paddingVertical: spacing.lg, textAlign: 'center' }}>
                  {t('common.noMatches')}
                </Text>
              ) : (
                filteredOptions.map((option) => {
                  const selected = option.value === selectedValue;
                  return (
                    <Pressable
                      key={option.value}
                      accessibilityRole="radio"
                      accessibilityState={{ selected }}
                      onPress={() => {
                        onSelect(option.value);
                        setOpen(false);
                      }}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        paddingVertical: 12,
                        paddingHorizontal: spacing.md,
                        borderRadius: radius.md,
                        backgroundColor: selected ? colors.infoBg : 'transparent',
                      }}
                    >
                      <View style={{ flex: 1 }}>
                        <Text
                          style={{
                            color: selected ? colors.primary : colors.text,
                            fontSize: 13,
                            fontWeight: selected ? '800' : '600',
                          }}
                        >
                          {option.label}
                        </Text>
                        {option.subtitle ? (
                          <Text style={{ color: colors.secondary, fontSize: 11, marginTop: 2 }}>
                            {option.subtitle}
                          </Text>
                        ) : null}
                      </View>
                      {selected ? (
                        <Text style={{ color: colors.primary, fontSize: 14, fontWeight: '900' }}>✓</Text>
                      ) : null}
                    </Pressable>
                  );
                })
              )}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
