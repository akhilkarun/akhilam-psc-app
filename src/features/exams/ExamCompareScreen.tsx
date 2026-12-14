import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { AppHeader, Card, LanguageToggle } from '../../components/ui/AppPrimitives';
import { useReferenceData } from '../../hooks/useReferenceData';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { SelectDropdownModal } from '../auth/components/SelectDropdownModal';
import { catalogApiService, type ExaminationDetail } from './services/catalogApiService';

export function ExamCompareScreen() {
  const { colors, spacing } = useAppTheme();
  const { language } = useTranslation();
  const { examinations, loading: refLoading } = useReferenceData();

  const [firstId, setFirstId] = useState('');
  const [secondId, setSecondId] = useState('');
  const [firstDetail, setFirstDetail] = useState<ExaminationDetail | null>(null);
  const [secondDetail, setSecondDetail] = useState<ExaminationDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (examinations.length > 0 && !firstId) {
      setFirstId(examinations[0].id);
      if (examinations.length > 1) {
        setSecondId(examinations[1].id);
      }
    }
  }, [examinations, firstId]);

  useEffect(() => {
    if (!firstId) return;
    setLoading(true);
    setError(null);
    Promise.all([
      catalogApiService.fetchExaminationDetail(firstId),
      secondId ? catalogApiService.fetchExaminationDetail(secondId) : Promise.resolve(null),
    ])
      .then(([a, b]) => {
        setFirstDetail(a);
        setSecondDetail(b);
      })
      .catch((err) => setError((err as ApiError).message ?? 'Unable to compare examinations.'))
      .finally(() => setLoading(false));
  }, [firstId, secondId]);

  const examOptions = examinations.map((e) => ({
    value: e.id,
    label: language === 'ml' ? e.name_ml || e.name_en : e.name_en,
  }));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }} edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="Compare Competitive Exams"
        subtitle={language === 'ml' ? 'പരീക്ഷാ താരതമ്യം' : 'Side-by-Side Pattern Comparison'}
        showBack
        right={<LanguageToggle />}
      />

      {refLoading && examinations.length === 0 ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <LoadingState message="Loading examinations..." />
        </View>
      ) : examinations.length === 0 ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
          <EmptyState title="No examinations available" description="Published examinations are required to compare." />
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 12 }}>
          <Card style={{ gap: 10 }}>
            <SelectDropdownModal
              label="First Examination"
              selectedValue={firstId}
              placeholder="Select first exam"
              options={examOptions}
              onSelect={setFirstId}
            />
            <SelectDropdownModal
              label="Second Examination"
              selectedValue={secondId}
              placeholder="Select second exam"
              options={examOptions}
              onSelect={setSecondId}
            />
          </Card>

          {loading ? (
            <LoadingState message="Comparing exam patterns..." />
          ) : error ? (
            <ErrorState title="Comparison unavailable" message={error} />
          ) : firstDetail ? (
            <Card style={{ padding: 0, overflow: 'hidden' }}>
              <View style={[styles.row, { backgroundColor: colors.primary, padding: 12 }]}>
                <Text style={[styles.colHeader, { flex: 1 }]}>Criteria</Text>
                <Text style={[styles.colHeader, { flex: 1 }]} numberOfLines={1}>
                  {firstDetail.short_code ?? firstDetail.name_en}
                </Text>
                <Text style={[styles.colHeader, { flex: 1 }]} numberOfLines={1}>
                  {secondDetail?.short_code ?? secondDetail?.name_en ?? '-'}
                </Text>
              </View>

              {[
                {
                  label: 'Questions',
                  a: `${firstDetail.pattern.total_questions} Qs`,
                  b: secondDetail ? `${secondDetail.pattern.total_questions} Qs` : '-',
                },
                {
                  label: 'Duration',
                  a: `${firstDetail.pattern.duration_minutes} mins`,
                  b: secondDetail ? `${secondDetail.pattern.duration_minutes} mins` : '-',
                },
                {
                  label: 'Negative Mark',
                  a: `-${firstDetail.pattern.negative_ratio}`,
                  b: secondDetail ? `-${secondDetail.pattern.negative_ratio}` : '-',
                },
                {
                  label: 'PYQ Papers',
                  a: String(firstDetail.counts?.pyq_papers ?? 0),
                  b: secondDetail ? String(secondDetail.counts?.pyq_papers ?? 0) : '-',
                },
              ].map((item, idx) => (
                <View
                  key={item.label}
                  style={[
                    styles.row,
                    {
                      padding: 12,
                      backgroundColor: idx % 2 === 1 ? colors.slate100 : colors.surface,
                      borderTopWidth: StyleSheet.hairlineWidth,
                      borderTopColor: colors.border,
                    },
                  ]}
                >
                  <Text style={{ flex: 1, color: colors.secondary, fontSize: 11, fontWeight: '600' }}>
                    {item.label}
                  </Text>
                  <Text style={{ flex: 1, color: colors.text, fontSize: 11, fontWeight: '800' }}>{item.a}</Text>
                  <Text style={{ flex: 1, color: colors.text, fontSize: 11, fontWeight: '800' }}>{item.b}</Text>
                </View>
              ))}
            </Card>
          ) : null}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  colHeader: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
});
