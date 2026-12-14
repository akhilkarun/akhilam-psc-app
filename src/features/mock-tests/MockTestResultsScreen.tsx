import { useCallback, useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Award, CheckCircle2, MinusCircle, XCircle } from 'lucide-react-native';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { Card, PrimaryButton, SectionTitle } from '../../components/ui/AppPrimitives';
import { screenHref } from '../../config/routes';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import {
  type MockAttemptResult,
  type MockAttemptSolutionItem,
  mockExamApiService,
} from './services/mockExamApiService';

export function MockTestResultsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ attemptId?: string }>();
  const { colors, spacing } = useAppTheme();
  const { language } = useTranslation();

  const [result, setResult] = useState<MockAttemptResult | null>(null);
  const [solutions, setSolutions] = useState<MockAttemptSolutionItem[]>([]);
  const [showSolutions, setShowSolutions] = useState(false);
  const [loadingSolutions, setLoadingSolutions] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadResult = useCallback(async () => {
    if (!params.attemptId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await mockExamApiService.fetchResult(params.attemptId);
      setResult(data);
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load mock test result.');
    } finally {
      setLoading(false);
    }
  }, [params.attemptId]);

  useEffect(() => {
    loadResult().catch(() => undefined);
  }, [loadResult]);

  const handleToggleSolutions = async () => {
    if (showSolutions) {
      setShowSolutions(false);
      return;
    }
    if (solutions.length > 0) {
      setShowSolutions(true);
      return;
    }
    if (!params.attemptId) return;
    setLoadingSolutions(true);
    try {
      const list = await mockExamApiService.fetchSolutions(params.attemptId);
      setSolutions(list);
      setShowSolutions(true);
    } finally {
      setLoadingSolutions(false);
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <LoadingState message="Loading scorecard..." />
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <ErrorState title="Result Unavailable" message={error} onRetry={loadResult} />
      </View>
    );
  }

  if (!result) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <EmptyState
          title="No result selected"
          description="Complete a mock exam or choose one from your history to view results."
          actionLabel="View History"
          onAction={() => router.push(screenHref('G23'))}
        />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 12 }}>
      <LinearGradient
        colors={['#17105F', '#231987']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ borderRadius: 20, padding: 20, alignItems: 'center', gap: 6 }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Award size={15} color="#FCD34D" />
          <Text style={{ color: '#BFDBFE', fontSize: 10, fontWeight: '900', letterSpacing: 0.6 }}>NET SCORE</Text>
        </View>
        <Text style={{ color: '#FFFFFF', fontSize: 32, fontWeight: '900' }}>
          {result.net_score.toFixed(2)}
        </Text>
        <View style={{ backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 5 }}>
          <Text style={{ color: '#FCD34D', fontSize: 11, fontWeight: '800' }}>
            {result.rank_position ? `Rank #${result.rank_position}` : 'Evaluated'}
            {result.percentile !== null ? ` • ${result.percentile.toFixed(1)} percentile` : ''}
            {` • ${result.accuracy_pct.toFixed(1)}% accuracy`}
          </Text>
        </View>
      </LinearGradient>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Card style={{ flex: 1, alignItems: 'center', paddingVertical: 12, gap: 4, backgroundColor: colors.successBg, borderColor: colors.successBorder }}>
          <CheckCircle2 size={18} color={colors.emerald} />
          <Text style={{ color: colors.emerald, fontSize: 18, fontWeight: '900' }}>{result.correct_count}</Text>
          <Text style={{ color: colors.secondary, fontSize: 10, fontWeight: '700' }}>Correct</Text>
        </Card>
        <Card style={{ flex: 1, alignItems: 'center', paddingVertical: 12, gap: 4, backgroundColor: colors.dangerBg, borderColor: colors.crimson }}>
          <XCircle size={18} color={colors.crimson} />
          <Text style={{ color: colors.crimson, fontSize: 18, fontWeight: '900' }}>{result.wrong_count}</Text>
          <Text style={{ color: colors.secondary, fontSize: 10, fontWeight: '700' }}>Wrong</Text>
        </Card>
        <Card style={{ flex: 1, alignItems: 'center', paddingVertical: 12, gap: 4, backgroundColor: colors.slate100, borderColor: colors.border }}>
          <MinusCircle size={18} color={colors.secondary} />
          <Text style={{ color: colors.text, fontSize: 18, fontWeight: '900' }}>{result.skipped_count}</Text>
          <Text style={{ color: colors.secondary, fontSize: 10, fontWeight: '700' }}>Skipped</Text>
        </Card>
      </View>

      <Card style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ color: colors.secondary, fontSize: 12, fontWeight: '700' }}>
          Raw Score: {result.raw_score.toFixed(2)}
        </Text>
        <Text style={{ color: colors.crimson, fontSize: 12, fontWeight: '700' }}>
          Negative Deducted: -{result.negative_deducted.toFixed(2)}
        </Text>
      </Card>

      {result.section_breakdown.length > 0 ? (
        <Card>
          <SectionTitle>Section Performance</SectionTitle>
          {result.section_breakdown.map((item, idx) => (
            <View
              key={item.section ?? item.name ?? String(idx)}
              style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 9 }}
            >
              <Text style={{ color: colors.text, fontSize: 11 }}>
                {item.section ?? item.name ?? `Section ${idx + 1}`}
              </Text>
              <Text style={{ color: colors.primary, fontSize: 11, fontWeight: '900' }}>
                {item.accuracy_pct !== undefined ? `${item.accuracy_pct}%` : item.score ?? ''}
              </Text>
            </View>
          ))}
        </Card>
      ) : null}

      <PrimaryButton
        label={loadingSolutions ? 'Loading Solutions...' : showSolutions ? 'Hide Solutions' : 'Review Solutions'}
        disabled={loadingSolutions}
        onPress={handleToggleSolutions}
      />

      {showSolutions
        ? solutions.map((sol, idx) => {
            const body =
              sol.translations[language]?.body ||
              sol.translations.en?.body ||
              sol.translations.ml?.body ||
              'Question';
            const exp =
              sol.explanations.find((e) => e.lang === language)?.body ?? sol.explanations[0]?.body;
            return (
              <Card key={`${sol.question_id}-${idx}`} style={{ gap: 6 }}>
                <Text style={{ color: colors.text, fontSize: 12, fontWeight: '800' }}>
                  Q{idx + 1}. {body}
                </Text>
                <Text
                  style={{
                    color: sol.is_correct ? colors.emerald : colors.crimson,
                    fontSize: 11,
                    fontWeight: '800',
                  }}
                >
                  Your Answer: {sol.selected_key ?? 'Skipped'} • Correct: {sol.correct_key ?? '—'} ({sol.marks_awarded} marks)
                </Text>
                {exp ? <Text style={{ color: colors.secondary, fontSize: 11 }}>{exp}</Text> : null}
              </Card>
            );
          })
        : null}

      <View style={{ flexDirection: 'row', gap: 8 }}>
        <PrimaryButton
          label="Mock History"
          onPress={() => router.push(screenHref('G23'))}
          style={{ flex: 1 }}
        />
        <PrimaryButton
          label="New Mock"
          variant="secondary"
          onPress={() => router.push(screenHref('G1'))}
          style={{ flex: 1 }}
        />
      </View>
    </ScrollView>
  );
}
