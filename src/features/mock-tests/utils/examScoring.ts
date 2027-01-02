export type ScoringAnswerInput = {
  questionId: number;
  selectedKey: string | null | undefined;
  correctKey: string;
  marks?: number;
  negativeRatio?: number;
};

export type ComputedMockScore = {
  totalQuestions: number;
  attemptedCount: number;
  correctCount: number;
  wrongCount: number;
  skippedCount: number;
  rawScore: number;
  negativeDeducted: number;
  netScore: number;
  accuracyPct: number;
};

function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

/**
 * Mirrors server-side MockGradingService::evaluateAgainstVersion() rules
 * for independent verification and UI previews.
 */
export function calculateMockScore(
  items: ScoringAnswerInput[],
  defaultMarks = 1,
  defaultNegativeRatio = 1 / 3,
): ComputedMockScore {
  let attemptedCount = 0;
  let correctCount = 0;
  let wrongCount = 0;
  let skippedCount = 0;
  let rawScore = 0;
  let negativeDeducted = 0;

  for (const item of items) {
    const marks = item.marks ?? defaultMarks;
    const negRatio = item.negativeRatio ?? defaultNegativeRatio;
    const selected = typeof item.selectedKey === 'string' ? item.selectedKey.trim().toUpperCase() : '';
    const correct = item.correctKey.trim().toUpperCase();

    if (!selected) {
      skippedCount += 1;
      continue;
    }

    attemptedCount += 1;
    if (selected === correct) {
      correctCount += 1;
      rawScore += marks;
    } else {
      wrongCount += 1;
      negativeDeducted += roundTo(marks * negRatio, 4);
    }
  }

  const netScore = roundTo(rawScore - negativeDeducted, 4);
  const accuracyPct = attemptedCount > 0 ? roundTo((correctCount / attemptedCount) * 100, 2) : 0;

  return {
    totalQuestions: items.length,
    attemptedCount,
    correctCount,
    wrongCount,
    skippedCount,
    rawScore: roundTo(rawScore, 4),
    negativeDeducted: roundTo(negativeDeducted, 4),
    netScore,
    accuracyPct,
  };
}

/**
 * Formats the per-wrong-answer penalty marks (marks_per_question * negative_ratio).
 */
export function formatNegativeMark(marksPerQuestion: number, negativeRatio: number): string {
  const penalty = Math.max(0, marksPerQuestion * negativeRatio);
  if (penalty === 0) return '0';
  return `-${Number(penalty.toFixed(2))}`;
}
