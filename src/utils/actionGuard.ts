/**
 * AKHILAM PSC — Centralized Double-Tap, Duplicate Action & Navigation Guard
 *
 * Strategy: Immediate first-action execution followed by temporary locking.
 * Never delays the first legitimate user tap. Always releases locks on
 * completion, rejection, or thrown error via try/catch/finally.
 */

export const DEFAULT_ACTION_COOLDOWN_MS = 450;
export const DEFAULT_NAV_COOLDOWN_MS = 450;
export const SAME_ROUTE_COOLDOWN_MS = 700;
export const DEFAULT_BACK_COOLDOWN_MS = 450;

let navLockedUntil = 0;
let lastNavTarget: string | null = null;
let lastNavAt = 0;
let backLockedUntil = 0;

function normalizeTarget(target: unknown): string {
  if (typeof target === 'string') {
    return target.split('?')[0].trim() || '/';
  }
  if (target && typeof target === 'object') {
    const record = target as { pathname?: unknown; params?: unknown };
    const pathname = typeof record.pathname === 'string' ? record.pathname : '';
    const params =
      record.params && typeof record.params === 'object'
        ? JSON.stringify(record.params)
        : '';
    return `${pathname}|${params}`;
  }
  return '';
}

/**
 * Checks whether a navigation transition should be allowed right now.
 * If allowed, immediately acquires the navigation lock for `cooldownMs`.
 */
export function tryAcquireNavigationLock(
  target?: unknown,
  options: { cooldownMs?: number; sameRouteCooldownMs?: number } = {},
): boolean {
  const now = Date.now();
  const cooldownMs = options.cooldownMs ?? DEFAULT_NAV_COOLDOWN_MS;
  const sameRouteCooldownMs = options.sameRouteCooldownMs ?? SAME_ROUTE_COOLDOWN_MS;

  if (now < navLockedUntil) {
    return false;
  }

  const normalized = target !== undefined ? normalizeTarget(target) : '';
  if (
    normalized !== '' &&
    lastNavTarget === normalized &&
    now - lastNavAt < sameRouteCooldownMs
  ) {
    return false;
  }

  navLockedUntil = now + cooldownMs;
  if (normalized !== '') {
    lastNavTarget = normalized;
    lastNavAt = now;
  }

  return true;
}

/**
 * Checks whether a back-navigation action should be allowed right now.
 * If allowed, acquires both the back lock and the general navigation lock.
 */
export function tryAcquireBackLock(cooldownMs = DEFAULT_BACK_COOLDOWN_MS): boolean {
  const now = Date.now();
  if (now < backLockedUntil || now < navLockedUntil) {
    return false;
  }
  backLockedUntil = now + cooldownMs;
  navLockedUntil = now + Math.min(cooldownMs, DEFAULT_NAV_COOLDOWN_MS);
  return true;
}

/**
 * Runs a navigation callback only if the global navigation lock is available.
 */
export function runGuardedNavigation(
  action: () => void,
  target?: unknown,
  options?: { cooldownMs?: number; sameRouteCooldownMs?: number },
): boolean {
  if (!tryAcquireNavigationLock(target, options)) {
    return false;
  }

  try {
    action();
    return true;
  } catch (error) {
    // Release lock immediately if navigation throws so the user isn't stuck.
    resetNavigationLock();
    throw error;
  }
}

/**
 * Runs a back-navigation callback only if the global back lock is available.
 */
export function runGuardedBack(
  action: () => void,
  cooldownMs = DEFAULT_BACK_COOLDOWN_MS,
): boolean {
  if (!tryAcquireBackLock(cooldownMs)) {
    return false;
  }

  try {
    action();
    return true;
  } catch (error) {
    backLockedUntil = 0;
    navLockedUntil = 0;
    throw error;
  }
}

/**
 * Checks if a navigation transition is currently locked.
 */
export function isNavigationLocked(): boolean {
  return Date.now() < navLockedUntil;
}

/**
 * Resets global navigation and back locks (useful in tests or error recovery).
 */
export function resetNavigationLock(): void {
  navLockedUntil = 0;
  lastNavTarget = null;
  lastNavAt = 0;
  backLockedUntil = 0;
}

/**
 * Generates a lightweight unique idempotency key suitable for React Native
 * without requiring Node crypto or extra native modules.
 */
export function createIdempotencyKey(prefix = 'mob'): string {
  const timePart = Date.now().toString(36);
  const randA = Math.random().toString(36).slice(2, 10);
  const randB = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${timePart}_${randA}${randB}`.slice(0, 96);
}
