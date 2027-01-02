import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Award,
  BookOpenCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  History,
  MinusCircle,
  Play,
  XCircle,
} from 'lucide-react-native';
import Svg, { Circle } from 'react-native-svg';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { PrimaryButton } from '../../components/ui/AppPrimitives';
import { screenHref } from '../../config/routes';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import {
  type MockAttemptResult,
  type MockAttemptSolutionItem,
  mockExamApiService,
} from './services/mockExamApiService';

function ScoreAccuracyRing({
  percentage,
  size = 78,
  strokeWidth = 7,
  accentColor,
}: {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  accentColor: string;
}) {
  const clamped = Math.max(0, Math.min(100, percentage));
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const dashOffset = circumference * (1 - clamped / 100);

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="rgba(255,255,255,0.2)"
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={accentColor}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View style={StyleSheet.absoluteFill}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text
            style={{
              color: '#FFFFFF',
              fontSize: 16,
              fontWeight: '800',
              fontVariant: ['tabular-nums'],
            }}
          >
            {Math.round(clamped)}%
          </Text>
          <Text style={{ color: 'rgba(255,255,255,0.75)', fontSize: 9.5, fontWeight: '600' }}>
            accuracy
          </Text>
        </View>
      </View>
    </View>
  );
}

export function MockTestResultsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ attemptId?: string }>();
  const { colors, radius, spacing } = useAppTheme();
  const { language } = useTranslation();
  const isMl = language === 'ml';

  const [result, setResult] = useState<MockAttemptResult | null>(null);
  const [solutions, setSolutions] = useState<MockAttemptSolutionItem[]>([]);
  const [showSolutions, setShowSolutions] = useState(false);
  const [loadingSolutions, setLoadingSolutions] = useState(false);
  const [solutionsError, setSolutionsError] = useState<string | null>(null);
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
      setSolutionsError(null);
      setShowSolutions(true);
      return;
    }
    if (!params.attemptId || loadingSolutions) return;
    setLoadingSolutions(true);
    setSolutionsError(null);
    try {
      const list = await mockExamApiService.fetchSolutions(params.attemptId);
      setSolutions(list);
      setShowSolutions(true);
    } catch (err) {
      setSolutionsError(
        (err as ApiError).message ||
          (isMl ? 'ഉത്തരവിശദീകരണങ്ങൾ ലോഡ് ചെയ്യാനായില്ല.' : 'Unable to load solutions. Please retry.'),
      );
    } finally {
      setLoadingSolutions(false);
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', backgroundColor: colors.canvas }}>
        <LoadingState message={isMl ? 'ഫലം ലോഡ് ചെയ്യുന്നു...' : 'Loading scorecard...'} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.lg, backgroundColor: colors.canvas }}>
        <ErrorState title={isMl ? 'ഫലം ലഭ്യമല്ല' : 'Result Unavailable'} message={error} onRetry={loadResult} />
      </View>
    );
  }

  if (!result) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.lg, backgroundColor: colors.canvas }}>
        <EmptyState
          title={isMl ? 'ഫലമൊന്നും തിരഞ്ഞെടുത്തിട്ടില്ല' : 'No result selected'}
          description={
            isMl
              ? 'ഒരു മോക്ക് പരീക്ഷ പൂർത്തിയാക്കുകയോ ചരിത്രത്തിൽ നിന്ന് തിരഞ്ഞെടുക്കുകയോ ചെയ്യുക.'
              : 'Complete a mock exam or choose one from your history to view results.'
          }
          actionLabel={isMl ? 'ചരിത്രം കാണുക' : 'View History'}
          onAction={() => router.push(screenHref('G23'))}
        />
      </View>
    );
  }

  const totalQs = Math.max(1, result.correct_count + result.wrong_count + result.skipped_count);
  const correctPct = (result.correct_count / totalQs) * 100;
  const wrongPct = (result.wrong_count / totalQs) * 100;
  const skippedPct = Math.max(0, 100 - correctPct - wrongPct);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.canvas }}
      contentContainerStyle={{
        padding: spacing.lg,
        paddingBottom: spacing.xxl,
        gap: spacing.lg,
      }}
      showsVerticalScrollIndicator={false}
    >
      {/* Theme-Reactive Editorial Scorecard Hero */}
      <View
        style={[
          styles.heroBand,
          {
            backgroundColor: colors.primary,
            borderRadius: radius.xl,
          },
        ]}
      >
        <View style={{ flex: 1, gap: 6 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Award size={14} color={colors.accentSoft} strokeWidth={2.2} />
            <Text style={styles.heroEyebrow}>
              {isMl ? 'നെറ്റ് സ്കോർ' : 'NET SCORE'}
            </Text>
          </View>
          <Text style={styles.heroScore}>
            {result.net_score.toFixed(2)}
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 2 }}>
            {result.rank_position ? (
              <View style={styles.heroPill}>
                <Text style={styles.heroPillText}>Rank #{result.rank_position}</Text>
              </View>
            ) : null}
            {result.percentile !== null ? (
              <View style={styles.heroPill}>
                <Text style={styles.heroPillText}>{result.percentile.toFixed(1)}%ile</Text>
              </View>
            ) : null}
          </View>
        </View>

        <ScoreAccuracyRing
          percentage={result.accuracy_pct}
          accentColor={colors.accent}
        />
      </View>

      {/* Distribution Bar + 3-Column Breakdown */}
      <View
        style={[
          styles.summaryCard,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderRadius: radius.lg,
          },
        ]}
      >
        <View
          style={{
            flexDirection: 'row',
            height: 8,
            borderRadius: 4,
            overflow: 'hidden',
            backgroundColor: colors.surfaceSubtle,
            gap: 2,
          }}
        >
          {correctPct > 0 ? (
            <View style={{ flex: correctPct, backgroundColor: colors.success }} />
          ) : null}
          {wrongPct > 0 ? (
            <View style={{ flex: wrongPct, backgroundColor: colors.danger }} />
          ) : null}
          {skippedPct > 0 ? (
            <View style={{ flex: skippedPct, backgroundColor: colors.borderStrong }} />
          ) : null}
        </View>

        <View style={styles.statsStrip}>
          <View style={[styles.statCol, { borderRightColor: colors.divider }]}>
            <CheckCircle2 size={18} color={colors.success} strokeWidth={2.1} />
            <Text style={[styles.statValue, { color: colors.success }]}>
              {result.correct_count}
            </Text>
            <Text style={[styles.statLabel, { color: colors.secondary }]}>
              {isMl ? 'ശരി' : 'Correct'}
            </Text>
          </View>

          <View style={[styles.statCol, { borderRightColor: colors.divider }]}>
            <XCircle size={18} color={colors.danger} strokeWidth={2.1} />
            <Text style={[styles.statValue, { color: colors.danger }]}>
              {result.wrong_count}
            </Text>
            <Text style={[styles.statLabel, { color: colors.secondary }]}>
              {isMl ? 'തെറ്റ്' : 'Wrong'}
            </Text>
          </View>

          <View style={[styles.statCol, { borderRightWidth: 0 }]}>
            <MinusCircle size={18} color={colors.textMuted} strokeWidth={2} />
            <Text style={[styles.statValue, { color: colors.text }]}>
              {result.skipped_count}
            </Text>
            <Text style={[styles.statLabel, { color: colors.secondary }]}>
              {isMl ? 'വിട്ടുപോയവ' : 'Skipped'}
            </Text>
          </View>
        </View>
      </View>

      {/* Score Calculation Ledger */}
      <View
        style={{
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderWidth: 1,
          borderRadius: radius.lg,
          overflow: 'hidden',
        }}
      >
        <View style={[styles.ledgerRow, { borderBottomColor: colors.divider, borderBottomWidth: StyleSheet.hairlineWidth }]}>
          <Text style={{ color: colors.secondary, fontSize: 13.5, fontWeight: '500' }}>
            {isMl ? 'ആകെ മാർക്ക് (Raw)' : 'Raw Score'}
          </Text>
          <Text style={{ color: colors.text, fontSize: 14, fontWeight: '700', fontVariant: ['tabular-nums'] }}>
            +{result.raw_score.toFixed(2)}
          </Text>
        </View>
        <View style={[styles.ledgerRow, { borderBottomColor: colors.divider, borderBottomWidth: StyleSheet.hairlineWidth }]}>
          <Text style={{ color: colors.secondary, fontSize: 13.5, fontWeight: '500' }}>
            {isMl ? 'നെഗറ്റീവ് മാർക്ക്' : 'Negative Deducted'}
          </Text>
          <Text style={{ color: colors.danger, fontSize: 14, fontWeight: '700', fontVariant: ['tabular-nums'] }}>
            -{result.negative_deducted.toFixed(2)}
          </Text>
        </View>
        <View style={styles.ledgerRow}>
          <Text style={{ color: colors.text, fontSize: 14, fontWeight: '700' }}>
            {isMl ? 'നെറ്റ് സ്കോർ' : 'Final Net Score'}
          </Text>
          <Text style={{ color: colors.primary, fontSize: 15.5, fontWeight: '800', fontVariant: ['tabular-nums'] }}>
            {result.net_score.toFixed(2)}
          </Text>
        </View>
      </View>

      {/* Section Breakdown (if available) */}
      {result.section_breakdown.length > 0 ? (
        <View
          style={{
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderWidth: 1,
            borderRadius: radius.lg,
            overflow: 'hidden',
          }}
        >
          <View style={{ paddingHorizontal: 14, paddingTop: 14, paddingBottom: 8 }}>
            <Text style={{ color: colors.textMuted, fontSize: 11, fontWeight: '700', letterSpacing: 0.8 }}>
              {isMl ? 'വിഷയാധിഷ്ഠിത പ്രകടനം' : 'SECTION PERFORMANCE'}
            </Text>
          </View>
          {result.section_breakdown.map((item, idx) => (
            <View
              key={item.section ?? item.name ?? String(idx)}
              style={[
                styles.ledgerRow,
                idx > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.divider },
              ]}
            >
              <Text style={{ color: colors.text, fontSize: 13.5, fontWeight: '600', flex: 1 }}>
                {item.section ?? item.name ?? `Section ${idx + 1}`}
              </Text>
              <Text style={{ color: colors.primary, fontSize: 13.5, fontWeight: '800', fontVariant: ['tabular-nums'] }}>
                {item.accuracy_pct !== undefined ? `${item.accuracy_pct}%` : item.score ?? ''}
              </Text>
            </View>
          ))}
        </View>
      ) : null}

      {/* Clear Action Hierarchy — 1 Primary + 2 Calm Secondary */}
      <Pressable
        accessibilityRole="button"
        disabled={loadingSolutions}
        onPress={handleToggleSolutions}
        style={({ pressed }) => [
          styles.primaryBtn,
          {
            backgroundColor: colors.buttonPrimaryBg,
            borderRadius: radius.md,
            opacity: pressed || loadingSolutions ? 0.86 : 1,
          },
        ]}
      >
        <BookOpenCheck size={18} color={colors.buttonPrimaryText} strokeWidth={2.2} />
        <Text style={{ color: colors.buttonPrimaryText, fontSize: 14.5, fontWeight: '700' }}>
          {loadingSolutions
            ? isMl
              ? 'ഉത്തരങ്ങൾ ലോഡ് ചെയ്യുന്നു...'
              : 'Loading Solutions...'
            : showSolutions
              ? isMl
                ? 'ഉത്തരങ്ങൾ മറയ്ക്കുക'
                : 'Hide Solutions'
              : isMl
                ? 'ഉത്തരങ്ങൾ പരിശോധിക്കുക'
                : 'Review Solutions'}
        </Text>
        {showSolutions ? (
          <ChevronUp size={18} color={colors.buttonPrimaryText} />
        ) : (
          <ChevronDown size={18} color={colors.buttonPrimaryText} />
        )}
      </Pressable>

      {solutionsError ? (
        <ErrorState
          title={isMl ? 'ഉത്തരങ്ങൾ ലഭ്യമല്ല' : 'Solutions Unavailable'}
          message={solutionsError}
          onRetry={handleToggleSolutions}
        />
      ) : null}

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push(screenHref('G23'))}
          style={({ pressed }) => [
            styles.secondaryBtn,
            {
              backgroundColor: colors.surface,
              borderColor: colors.borderStrong,
              borderRadius: radius.md,
              opacity: pressed ? 0.84 : 1,
            },
          ]}
        >
          <History size={16} color={colors.text} strokeWidth={2} />
          <Text style={{ color: colors.text, fontSize: 13.5, fontWeight: '700' }}>
            {isMl ? 'ചരിത്രം' : 'Mock History'}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push(screenHref('G1'))}
          style={({ pressed }) => [
            styles.secondaryBtn,
            {
              backgroundColor: colors.surface,
              borderColor: colors.primaryBorder,
              borderRadius: radius.md,
              opacity: pressed ? 0.84 : 1,
            },
          ]}
        >
          <Play size={16} color={colors.primary} strokeWidth={2.2} />
          <Text style={{ color: colors.primary, fontSize: 13.5, fontWeight: '700' }}>
            {isMl ? 'പുതിയ മോക്ക്' : 'New Mock'}
          </Text>
        </Pressable>
      </View>

      {/* Expandable Solutions List */}
      {showSolutions ? (
        <View style={{ gap: 10 }}>
          {solutions.map((sol, idx) => {
            const body =
              sol.translations[language]?.body ||
              sol.translations.en?.body ||
              sol.translations.ml?.body ||
              'Question';
            const exp =
              sol.explanations.find((e) => e.lang === language)?.body ?? sol.explanations[0]?.body;
            const statusBg = sol.selected_key
              ? sol.is_correct
                ? colors.successBg
                : colors.dangerBg
              : colors.surfaceSubtle;
            const statusFg = sol.selected_key
              ? sol.is_correct
                ? colors.successText
                : colors.danger
              : colors.secondary;
            const statusLabel = sol.selected_key
              ? sol.is_correct
                ? 'Correct'
                : 'Wrong'
              : 'Skipped';

            return (
              <View
                key={`${sol.question_id}-${idx}`}
                style={{
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderWidth: 1,
                  borderRadius: radius.lg,
                  padding: 15,
                  gap: 8,
                }}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={{ color: colors.textMuted, fontSize: 11.5, fontWeight: '700' }}>
                    Q{idx + 1}
                  </Text>
                  <View style={{ backgroundColor: statusBg, paddingHorizontal: 9, paddingVertical: 3, borderRadius: radius.pill }}>
                    <Text style={{ color: statusFg, fontSize: 11, fontWeight: '700' }}>
                      {statusLabel} · {sol.marks_awarded}m
                    </Text>
                  </View>
                </View>
                <Text style={{ color: colors.text, fontSize: 14.5, fontWeight: '600', lineHeight: isMl ? 24 : 22 }}>
                  {body}
                </Text>
                <Text style={{ color: colors.secondary, fontSize: 12.5 }}>
                  Your answer: <Text style={{ fontWeight: '700', color: statusFg }}>{sol.selected_key ?? 'Skipped'}</Text>
                  {'  ·  '}
                  Correct: <Text style={{ fontWeight: '700', color: colors.success }}>{sol.correct_key ?? '—'}</Text>
                </Text>
                {exp ? (
                  <View style={{ backgroundColor: colors.surfaceSubtle, borderRadius: radius.md, padding: 10 }}>
                    <Text style={{ color: colors.text, fontSize: 13, lineHeight: isMl ? 21 : 19 }}>
                      {exp}
                    </Text>
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  heroBand: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    gap: 14,
  },
  heroEyebrow: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  heroScore: {
    color: '#FFFFFF',
    fontSize: 38,
    fontWeight: '800',
    letterSpacing: -0.6,
    fontVariant: ['tabular-nums'],
  },
  heroPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  heroPillText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  summaryCard: {
    borderWidth: 1,
    padding: 16,
    gap: 16,
  },
  statsStrip: {
    flexDirection: 'row',
  },
  statCol: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    borderRightWidth: StyleSheet.hairlineWidth,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  ledgerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  primaryBtn: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 18,
  },
  secondaryBtn: {
    flex: 1,
    minHeight: 46,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
});
