import {
  createIdempotencyKey,
  isNavigationLocked,
  resetNavigationLock,
  runGuardedBack,
  runGuardedNavigation,
  tryAcquireBackLock,
  tryAcquireNavigationLock,
} from '../actionGuard';

describe('actionGuard', () => {
  beforeEach(() => {
    resetNavigationLock();
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2027-01-01T00:00:00.000Z'));
  });

  afterEach(() => {
    jest.useRealTimers();
    resetNavigationLock();
  });

  it('executes the first navigation immediately and blocks rapid duplicates', () => {
    const push = jest.fn();

    expect(runGuardedNavigation(() => push('/learn'), '/learn')).toBe(true);
    expect(runGuardedNavigation(() => push('/learn'), '/learn')).toBe(false);
    expect(runGuardedNavigation(() => push('/practice'), '/practice')).toBe(false);
    expect(push).toHaveBeenCalledTimes(1);
    expect(isNavigationLocked()).toBe(true);

    jest.advanceTimersByTime(500);
    expect(isNavigationLocked()).toBe(false);
    // Different route allowed after general cooldown
    expect(runGuardedNavigation(() => push('/practice'), '/practice')).toBe(true);
    expect(push).toHaveBeenCalledTimes(2);
  });

  it('blocks duplicate navigation to the exact same route during same-route cooldown', () => {
    expect(tryAcquireNavigationLock('/community', { cooldownMs: 200, sameRouteCooldownMs: 700 })).toBe(true);
    jest.advanceTimersByTime(300);
    expect(tryAcquireNavigationLock('/community', { cooldownMs: 200, sameRouteCooldownMs: 700 })).toBe(false);
    jest.advanceTimersByTime(500);
    expect(tryAcquireNavigationLock('/community', { cooldownMs: 200, sameRouteCooldownMs: 700 })).toBe(true);
  });

  it('releases navigation lock if the callback throws', () => {
    expect(() =>
      runGuardedNavigation(() => {
        throw new Error('nav failed');
      }, '/exams/1'),
    ).toThrow('nav failed');

    expect(isNavigationLocked()).toBe(false);
    expect(tryAcquireNavigationLock('/exams/1')).toBe(true);
  });

  it('blocks rapid back-navigation triggers and recovers after cooldown or error', () => {
    const back = jest.fn();

    expect(runGuardedBack(back, 400)).toBe(true);
    expect(runGuardedBack(back, 400)).toBe(false);
    expect(tryAcquireBackLock(400)).toBe(false);
    expect(back).toHaveBeenCalledTimes(1);

    jest.advanceTimersByTime(450);
    expect(() =>
      runGuardedBack(() => {
        throw new Error('back failed');
      }),
    ).toThrow('back failed');

    expect(runGuardedBack(back, 400)).toBe(true);
    expect(back).toHaveBeenCalledTimes(2);
  });

  it('generates unique idempotency keys with the requested prefix', () => {
    const first = createIdempotencyKey('mock');
    const second = createIdempotencyKey('mock');
    expect(first.startsWith('mock_')).toBe(true);
    expect(second.startsWith('mock_')).toBe(true);
    expect(first).not.toBe(second);
  });
});
