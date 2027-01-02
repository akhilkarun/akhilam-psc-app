import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { ChevronRight, Flame, Target, TrendingUp } from 'lucide-react-native';
import Svg, { Circle, Rect } from 'react-native-svg';
import { ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { useAppStore } from '../../store/appStore';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import {
  dashboardApiService,
  type DashboardPayload,
} from '../dashboard/services/dashboardApiService';
import {
  mockExamApiService,
  type MockAttemptHistoryItem,
} from '../mock-tests/services/mockExamApiService';

function AccuracyRing({
  percentage,
  size = 92,
  strokeWidth = 8,
  activeColor,
  trackColor,
  textColor,
}: {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  activeColor: string;
  trackColor: string;
  textColor: string;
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
          stroke={trackColor}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={activeColor}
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
              color: textColor,
              fontSize: 20,
              fontWeight: '800',
              fontVariant: ['tabular-nums'],
            }}
          >
            {clamped}%
          </Text>
        </View>
      </View>
    </View>
  );
}

export function PerformanceAnalyticsScreen() {
  const router = useRouter();
  const { colors, radius, spacing } = useAppTheme();
  const language = useAppStore((state) => state.language);
  const isMl = language === 'ml';

  const [dashboard, setDashboard] = useState<DashboardPayload | null>(null);
  const [attempts, setAttempts] = useState<MockAttemptHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [dash, hist] = await Promise.all([
        dashboardApiService.fetchDashboard(),
        mockExamApiService.fetchHistory().catch(() => [] as MockAttemptHistoryItem[]),
      ]);
      setDashboard(dash);
      setAttempts(hist);
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load performance analytics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics().catch(() => undefined);
  }, [loadAnalytics]);

  if (loading && !dashboard) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', backgroundColor: colors.canvas }}>
        <LoadingState message={isMl ? 'പ്രകടന റിപ്പോർട്ട് ലോഡ് ചെയ്യുന്നു...' : 'Loading analytics...'} />
      </View>
    );
  }

  if (error && !dashboard) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.lg, backgroundColor: colors.canvas }}>
        <ErrorState
          title={isMl ? 'റിപ്പോർട്ട് ലഭ്യമല്ല' : 'Analytics Unavailable'}
          message={error}
          onRetry={loadAnalytics}
        />
      </View>
    );
  }

  const accuracy = Math.round(dashboard?.stats.accuracy_pct ?? 0);
  const attemptedQuestions = dashboard?.stats.questions_attempted ?? 0;
  const studiedMinutes = dashboard?.stats.studied_today_minutes ?? 0;
  const streakDays = dashboard?.stats.streak_days ?? 0;

  const evaluated = attempts
    .filter((a) => a.result !== null)
    .slice(0, 6)
    .reverse();

  const maxScore = Math.max(
    1,
    ...evaluated.map((a) => Math.max(0, a.result?.net_score ?? 0)),
  );
  const latestScore = evaluated.length
    ? evaluated[evaluated.length - 1].result?.net_score ?? 0
    : null;

  const recommendations = [
    {
      id: 'mistakes',
      title: isMl ? 'തെറ്റിയ ചോദ്യങ്ങൾ വീണ്ടും പരിശീലിക്കുക' : 'Review Mistake Pool',
      subtitle: isMl
        ? 'അവസാന പരിശീലനങ്ങളിൽ തെറ്റിയ ചോദ്യങ്ങൾ'
        : 'Focus on previously missed questions to raise accuracy',
      route: '/bookmarks/mistakes' as Href,
    },
    {
      id: 'mock',
      title: isMl ? 'പുതിയ മോക്ക് ടെസ്റ്റ് എഴുതുക' : 'Take a Full Mock Test',
      subtitle: isMl
        ? 'സമയബന്ധിത പരീക്ഷാ പരിശീലനം'
        : 'Benchmark speed and negative marking under exam timing',
      route: '/G1' as Href,
    },
    {
      id: 'pyq',
      title: isMl ? 'മുൻവർഷ ചോദ്യപേപ്പറുകൾ' : 'Practice Previous Papers',
      subtitle: isMl
        ? 'യഥാർത്ഥ PSC ചോദ്യരീതി മനസ്സിലാക്കുക'
        : 'Build confidence with official Kerala PSC papers',
      route: '/E1' as Href,
    },
  ];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.canvas }}
      contentContainerStyle={{
        padding: spacing.lg,
        paddingBottom: spacing.xxl,
        gap: spacing.xl,
      }}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={loadAnalytics} tintColor={colors.primary} />
      }
    >
      {/* Editorial Accuracy Masthead */}
      <View
        style={[
          styles.heroBand,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderRadius: radius.lg,
          },
        ]}
      >
        <View style={{ flex: 1, gap: 6 }}>
          <Text
            style={{
              color: colors.primary,
              fontSize: 11,
              fontWeight: '700',
              letterSpacing: 0.8,
              textTransform: 'uppercase',
            }}
          >
            {isMl ? 'പ്രകടന സംഗ്രഹം' : 'PERFORMANCE SUMMARY'}
          </Text>
          <Text
            style={{
              color: colors.text,
              fontSize: 22,
              fontWeight: '800',
              letterSpacing: -0.3,
              lineHeight: isMl ? 31 : 28,
            }}
          >
            {isMl ? 'മൊത്തത്തിലുള്ള കൃത്യത' : 'Overall Accuracy'}
          </Text>
          <Text style={{ color: colors.secondary, fontSize: 13.5, lineHeight: 20 }}>
            {isMl
              ? `${attemptedQuestions} ചോദ്യങ്ങൾ · ${attempts.length} മോക്ക് പരീക്ഷകൾ`
              : `${attemptedQuestions} questions attempted across ${attempts.length} mock tests`}
          </Text>
        </View>
        <AccuracyRing
          percentage={accuracy}
          activeColor={accuracy >= 70 ? colors.success : accuracy >= 45 ? colors.accent : colors.primary}
          trackColor={colors.surfaceSubtle}
          textColor={colors.text}
        />
      </View>

      {/* Hairline Study Cadence Strip */}
      <View
        style={[
          styles.kpiStrip,
          {
            borderColor: colors.border,
            backgroundColor: colors.surface,
            borderRadius: radius.lg,
          },
        ]}
      >
        <View style={[styles.kpiCell, { borderRightColor: colors.divider }]}>
          <Flame size={16} color={colors.accent} strokeWidth={2} />
          <Text style={[styles.kpiValue, { color: colors.text }]}>{streakDays}d</Text>
          <Text style={[styles.kpiLabel, { color: colors.secondary }]}>
            {isMl ? 'തുടർച്ച' : 'Streak'}
          </Text>
        </View>
        <View style={[styles.kpiCell, { borderRightColor: colors.divider }]}>
          <Target size={16} color={colors.primary} strokeWidth={2} />
          <Text style={[styles.kpiValue, { color: colors.text }]}>{studiedMinutes}m</Text>
          <Text style={[styles.kpiLabel, { color: colors.secondary }]}>
            {isMl ? 'ഇന്ന്' : 'Today'}
          </Text>
        </View>
        <View style={[styles.kpiCell, { borderRightWidth: 0 }]}>
          <TrendingUp size={16} color={colors.secondaryBrand} strokeWidth={2} />
          <Text style={[styles.kpiValue, { color: colors.text }]}>
            {latestScore !== null ? latestScore.toFixed(1) : '—'}
          </Text>
          <Text style={[styles.kpiLabel, { color: colors.secondary }]}>
            {isMl ? 'അവസാന സ്കോർ' : 'Latest Score'}
          </Text>
        </View>
      </View>

      {/* Mock Score Trend Chart */}
      <View style={{ gap: spacing.sm }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>
            {isMl ? 'മോക്ക് സ്കോർ പുരോഗതി' : 'Mock Score Trend'}
          </Text>
          <Text style={{ color: colors.textMuted, fontSize: 12 }}>
            {isMl ? `അവസാന ${evaluated.length} ശ്രമങ്ങൾ` : `Last ${evaluated.length} attempts`}
          </Text>
        </View>

        <View
          style={{
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderWidth: 1,
            borderRadius: radius.lg,
            padding: 16,
          }}
        >
          {evaluated.length === 0 ? (
            <Text style={{ color: colors.secondary, fontSize: 13.5, lineHeight: 20 }}>
              {isMl
                ? 'നിങ്ങളുടെ ആദ്യ മോക്ക് ടെസ്റ്റ് പൂർത്തിയാക്കുമ്പോൾ സ്കോർ പുരോഗതി ഇവിടെ കാണാം.'
                : 'Complete your first mock test to unlock your score trajectory chart.'}
            </Text>
          ) : (
            <View style={{ gap: 10 }}>
              <Svg width="100%" height={116} viewBox="0 0 300 116">
                {evaluated.map((item, idx) => {
                  const score = Math.max(0, item.result?.net_score ?? 0);
                  const barH = Math.max(8, Math.round((score / maxScore) * 86));
                  const gap = 300 / evaluated.length;
                  const barW = Math.min(34, gap * 0.54);
                  const x = idx * gap + (gap - barW) / 2;
                  const y = 96 - barH;
                  const isLatest = idx === evaluated.length - 1;
                  return (
                    <Rect
                      key={item.id ?? idx}
                      x={x}
                      y={y}
                      width={barW}
                      height={barH}
                      rx={5}
                      fill={isLatest ? colors.primary : colors.secondaryBrand}
                      opacity={isLatest ? 1 : 0.72}
                    />
                  );
                })}
              </Svg>
              <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
                {evaluated.map((item, idx) => (
                  <Text
                    key={item.id ?? idx}
                    style={{
                      color: idx === evaluated.length - 1 ? colors.primary : colors.textMuted,
                      fontSize: 11.5,
                      fontWeight: idx === evaluated.length - 1 ? '700' : '500',
                      fontVariant: ['tabular-nums'],
                    }}
                  >
                    {(item.result?.net_score ?? 0).toFixed(1)}
                  </Text>
                ))}
              </View>
            </View>
          )}
        </View>
      </View>

      {/* Recommended Next Steps — Unboxed Hairline List */}
      <View style={{ gap: spacing.sm }}>
        <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>
          {isMl ? 'അടുത്തതായി ചെയ്യേണ്ടത്' : 'Recommended Next Steps'}
        </Text>
        <View
          style={{
            borderTopWidth: StyleSheet.hairlineWidth,
            borderBottomWidth: StyleSheet.hairlineWidth,
            borderColor: colors.border,
          }}
        >
          {recommendations.map((item, idx) => {
            const isLast = idx === recommendations.length - 1;
            return (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                accessibilityLabel={item.title}
                onPress={() => router.push(item.route)}
                style={({ pressed }) => [
                  styles.recRow,
                  !isLast && {
                    borderBottomWidth: StyleSheet.hairlineWidth,
                    borderBottomColor: colors.divider,
                  },
                  { backgroundColor: pressed ? colors.surfaceSubtle : 'transparent' },
                ]}
              >
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={{ color: colors.text, fontSize: 14.5, fontWeight: '700' }}>
                    {item.title}
                  </Text>
                  <Text style={{ color: colors.secondary, fontSize: 12.5, lineHeight: 18 }}>
                    {item.subtitle}
                  </Text>
                </View>
                <ChevronRight size={18} color={colors.textMuted} strokeWidth={1.8} />
              </Pressable>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  heroBand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 18,
    borderWidth: 1,
  },
  kpiStrip: {
    flexDirection: 'row',
    borderWidth: 1,
    overflow: 'hidden',
  },
  kpiCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    gap: 4,
    borderRightWidth: StyleSheet.hairlineWidth,
  },
  kpiValue: {
    fontSize: 18,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  kpiLabel: {
    fontSize: 11.5,
    fontWeight: '500',
  },
  recRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 4,
  },
});
