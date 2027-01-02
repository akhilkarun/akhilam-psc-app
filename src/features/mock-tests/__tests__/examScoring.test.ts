import { calculateMockScore, formatNegativeMark } from '../utils/examScoring';

describe('examScoring (Kerala PSC negative marking)', () => {
  it('handles zero answers (all skipped)', () => {
    const result = calculateMockScore([
      { questionId: 1, selectedKey: null, correctKey: 'A' },
      { questionId: 2, selectedKey: '', correctKey: 'B' },
      { questionId: 3, selectedKey: '   ', correctKey: 'C' },
    ]);

    expect(result).toEqual({
      totalQuestions: 3,
      attemptedCount: 0,
      correctCount: 0,
      wrongCount: 0,
      skippedCount: 3,
      rawScore: 0,
      negativeDeducted: 0,
      netScore: 0,
      accuracyPct: 0,
    });
  });

  it('handles all correct answers', () => {
    const result = calculateMockScore([
      { questionId: 1, selectedKey: 'a', correctKey: 'A' },
      { questionId: 2, selectedKey: ' B ', correctKey: 'b' },
      { questionId: 3, selectedKey: 'C', correctKey: 'C' },
      { questionId: 4, selectedKey: 'D', correctKey: 'D' },
    ]);

    expect(result.correctCount).toBe(4);
    expect(result.wrongCount).toBe(0);
    expect(result.skippedCount).toBe(0);
    expect(result.rawScore).toBe(4);
    expect(result.negativeDeducted).toBe(0);
    expect(result.netScore).toBe(4);
    expect(result.accuracyPct).toBe(100);
  });

  it('handles all wrong answers with 1/3 negative marking', () => {
    const result = calculateMockScore([
      { questionId: 1, selectedKey: 'B', correctKey: 'A' },
      { questionId: 2, selectedKey: 'C', correctKey: 'B' },
      { questionId: 3, selectedKey: 'D', correctKey: 'C' },
    ], 1, 1 / 3);

    expect(result.correctCount).toBe(0);
    expect(result.wrongCount).toBe(3);
    expect(result.rawScore).toBe(0);
    expect(result.negativeDeducted).toBeCloseTo(0.9999, 4);
    expect(result.netScore).toBeCloseTo(-0.9999, 4);
    expect(result.accuracyPct).toBe(0);
  });

  it('handles partial answers with mixed marks and negative ratios', () => {
    // 2 correct (1 mark each = +2), 1 wrong (1 mark * 0.3333 = -0.3333), 1 skipped (0)
    const kpscResult = calculateMockScore(
      [
        { questionId: 1, selectedKey: 'A', correctKey: 'A' },
        { questionId: 2, selectedKey: 'B', correctKey: 'B' },
        { questionId: 3, selectedKey: 'A', correctKey: 'C' },
        { questionId: 4, selectedKey: null, correctKey: 'D' },
      ],
      1,
      0.3333,
    );

    expect(kpscResult.attemptedCount).toBe(3);
    expect(kpscResult.correctCount).toBe(2);
    expect(kpscResult.wrongCount).toBe(1);
    expect(kpscResult.skippedCount).toBe(1);
    expect(kpscResult.rawScore).toBe(2);
    expect(kpscResult.negativeDeducted).toBe(0.3333);
    expect(kpscResult.netScore).toBe(1.6667);
    expect(kpscResult.accuracyPct).toBe(66.67);

    // Custom marks: 2 marks per question, 0.25 ratio -> -0.5 penalty
    const customResult = calculateMockScore(
      [
        { questionId: 10, selectedKey: 'A', correctKey: 'A', marks: 2, negativeRatio: 0.25 },
        { questionId: 11, selectedKey: 'B', correctKey: 'C', marks: 2, negativeRatio: 0.25 },
      ],
    );
    expect(customResult.rawScore).toBe(2);
    expect(customResult.negativeDeducted).toBe(0.5);
    expect(customResult.netScore).toBe(1.5);
    expect(customResult.accuracyPct).toBe(50);
  });

  it('formats negative marking display using marks_per_question * negative_ratio', () => {
    expect(formatNegativeMark(1, 0)).toBe('0');
    expect(formatNegativeMark(1, 1 / 3)).toBe('-0.33');
    expect(formatNegativeMark(2, 0.25)).toBe('-0.5');
    expect(formatNegativeMark(2, 1 / 3)).toBe('-0.67');
  });
});
