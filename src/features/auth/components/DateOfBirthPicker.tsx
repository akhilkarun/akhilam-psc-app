import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { PrimaryButton } from '../../../components/ui/AppPrimitives';
import { useTranslation } from '../../../i18n';
import { useAppTheme } from '../../../theme';
import { isFutureCalendarDate, isValidCalendarDate } from '../validation/authValidation';
import { FormErrorMessage } from './FormErrorMessage';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const;

function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

export function DateOfBirthPicker({
  label = 'Date of Birth (For PSC Age Eligibility)',
  required = true,
  value,
  onChange,
  error,
}: {
  label?: string;
  required?: boolean;
  value: string;
  onChange: (isoDate: string) => void;
  error?: string;
}) {
  const { dark, colors, radius, spacing } = useAppTheme();
  const { t } = useTranslation();
  const today = useMemo(() => new Date(), []);
  const currentYear = today.getFullYear();

  const initialParts = useMemo(() => {
    if (isValidCalendarDate(value)) {
      const [y, m, d] = value.split('-').map(Number);
      return { year: y, month: m, day: d };
    }
    return { year: currentYear - 22, month: 1, day: 1 };
  }, [currentYear, value]);

  const [open, setOpen] = useState(false);
  const [draftYear, setDraftYear] = useState(initialParts.year);
  const [draftMonth, setDraftMonth] = useState(initialParts.month);
  const [draftDay, setDraftDay] = useState(initialParts.day);

  const years = useMemo(() => {
    const list: number[] = [];
    for (let y = currentYear; y >= 1950; y -= 1) {
      list.push(y);
    }
    return list;
  }, [currentYear]);

  const maxDay = daysInMonth(draftYear, draftMonth);
  const clampedDay = Math.min(draftDay, maxDay);
  const candidateIso = `${draftYear}-${pad2(draftMonth)}-${pad2(clampedDay)}`;
  const isFuture = isFutureCalendarDate(candidateIso);

  const openModal = () => {
    setDraftYear(initialParts.year);
    setDraftMonth(initialParts.month);
    setDraftDay(initialParts.day);
    setOpen(true);
  };

  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={{ color: dark ? colors.text : '#102A6B', fontSize: 13, fontWeight: '600', marginBottom: 7 }}>
        {label}
        {required ? <Text style={{ color: colors.crimson }}> *</Text> : null}
      </Text>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={openModal}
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
        }}
      >
        <Text
          style={{
            color: value ? (dark ? colors.text : '#102A6B') : dark ? colors.slate500 : '#8A95A8',
            fontSize: 14,
            fontWeight: value ? '600' : '400',
          }}
        >
          {value || t('auth.dobPlaceholder')}
        </Text>
        <Text style={{ color: colors.secondary, fontSize: 14 }}>📅</Text>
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
              maxWidth: 460,
              width: '100%',
              alignSelf: 'center',
              gap: spacing.md,
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: colors.text, fontSize: 15, fontWeight: '800' }}>
                {t('auth.dobModalTitle')}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('common.close')}
                onPress={() => setOpen(false)}
                hitSlop={8}
              >
                <Text style={{ color: colors.secondary, fontSize: 16, fontWeight: '700' }}>✕</Text>
              </Pressable>
            </View>

            <View
              style={{
                backgroundColor: colors.infoBg,
                borderRadius: radius.md,
                padding: spacing.sm,
                alignItems: 'center',
              }}
            >
              <Text style={{ color: colors.primary, fontSize: 14, fontWeight: '800' }}>
                {candidateIso}
              </Text>
            </View>

            <View style={{ flexDirection: 'row', gap: spacing.sm, height: 220 }}>
              {/* Year */}
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.secondary, fontSize: 10, fontWeight: '800', marginBottom: 4 }}>
                  {t('auth.dobYear')}
                </Text>
                <ScrollView style={{ borderWidth: 1, borderColor: colors.border, borderRadius: radius.md }}>
                  {years.map((year) => {
                    const selected = year === draftYear;
                    return (
                      <Pressable
                        key={year}
                        onPress={() => setDraftYear(year)}
                        style={{
                          paddingVertical: 8,
                          alignItems: 'center',
                          backgroundColor: selected ? colors.primary : 'transparent',
                        }}
                      >
                        <Text
                          style={{
                            color: selected ? colors.onPrimary : colors.text,
                            fontSize: 12,
                            fontWeight: selected ? '800' : '500',
                          }}
                        >
                          {year}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>

              {/* Month */}
              <View style={{ flex: 1.4 }}>
                <Text style={{ color: colors.secondary, fontSize: 10, fontWeight: '800', marginBottom: 4 }}>
                  {t('auth.dobMonth')}
                </Text>
                <ScrollView style={{ borderWidth: 1, borderColor: colors.border, borderRadius: radius.md }}>
                  {MONTHS.map((monthName, idx) => {
                    const monthNumber = idx + 1;
                    const selected = monthNumber === draftMonth;
                    return (
                      <Pressable
                        key={monthName}
                        onPress={() => setDraftMonth(monthNumber)}
                        style={{
                          paddingVertical: 8,
                          paddingHorizontal: 8,
                          backgroundColor: selected ? colors.primary : 'transparent',
                        }}
                      >
                        <Text
                          numberOfLines={1}
                          style={{
                            color: selected ? colors.onPrimary : colors.text,
                            fontSize: 12,
                            fontWeight: selected ? '800' : '500',
                          }}
                        >
                          {monthName}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>

              {/* Day */}
              <View style={{ flex: 0.9 }}>
                <Text style={{ color: colors.secondary, fontSize: 10, fontWeight: '800', marginBottom: 4 }}>
                  {t('auth.dobDay')}
                </Text>
                <ScrollView style={{ borderWidth: 1, borderColor: colors.border, borderRadius: radius.md }}>
                  {Array.from({ length: maxDay }).map((_, idx) => {
                    const dayNumber = idx + 1;
                    const selected = dayNumber === clampedDay;
                    return (
                      <Pressable
                        key={dayNumber}
                        onPress={() => setDraftDay(dayNumber)}
                        style={{
                          paddingVertical: 8,
                          alignItems: 'center',
                          backgroundColor: selected ? colors.primary : 'transparent',
                        }}
                      >
                        <Text
                          style={{
                            color: selected ? colors.onPrimary : colors.text,
                            fontSize: 12,
                            fontWeight: selected ? '800' : '500',
                          }}
                        >
                          {pad2(dayNumber)}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>
            </View>

            {isFuture ? (
              <FormErrorMessage message={t('auth.dobFutureWarning')} />
            ) : null}

            <View style={{ flexDirection: 'row', gap: spacing.sm }}>
              <PrimaryButton
                label={t('common.cancel')}
                variant="secondary"
                onPress={() => setOpen(false)}
                style={{ flex: 1 }}
              />
              <PrimaryButton
                label={t('auth.dobConfirm')}
                disabled={isFuture}
                onPress={() => {
                  onChange(candidateIso);
                  setOpen(false);
                }}
                style={{ flex: 1 }}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
