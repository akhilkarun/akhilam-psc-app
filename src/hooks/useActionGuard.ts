import { useCallback, useEffect, useRef, useState } from 'react';
import { DEFAULT_ACTION_COOLDOWN_MS } from '../utils/actionGuard';

export type ActionGuardOptions = {
  /** Minimum cooldown window (ms) after action completes/starts before re-enabling. */
  cooldownMs?: number;
  /** When false, disables the guard (useful for multi-tap controls like media seek). */
  enabled?: boolean;
};

/**
 * Reusable action guard hook for React Native screens & components.
 *
 * - First tap executes immediately with zero artificial delay.
 * - Blocks duplicate taps while an async action is in flight OR within `cooldownMs`.
 * - Always releases the lock in `try/catch/finally` so buttons recover after errors.
 * - Safely ignores state updates after unmount and clears cooldown timers on cleanup.
 */
export function useActionGuard(options: ActionGuardOptions = {}) {
  const { cooldownMs = DEFAULT_ACTION_COOLDOWN_MS, enabled = true } = options;

  const [isPending, setIsPending] = useState(false);
  const busyRef = useRef(false);
  const cooldownUntilRef = useRef(0);
  const mountedRef = useRef(true);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, []);

  const scheduleCooldownClear = useCallback((durationMs: number) => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (durationMs <= 0) {
      cooldownUntilRef.current = 0;
      return;
    }
    cooldownUntilRef.current = Date.now() + durationMs;
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      cooldownUntilRef.current = 0;
    }, durationMs);
  }, []);

  const run = useCallback(
    <T>(action: () => T | Promise<T>, overrideCooldownMs?: number): T | Promise<T> | undefined => {
      if (!enabled) {
        return action();
      }

      const now = Date.now();
      if (busyRef.current || now < cooldownUntilRef.current) {
        return undefined;
      }

      const effectiveCooldown = overrideCooldownMs ?? cooldownMs;
      busyRef.current = true;
      scheduleCooldownClear(effectiveCooldown);

      let result: T | Promise<T>;
      try {
        result = action();
      } catch (error) {
        busyRef.current = false;
        cooldownUntilRef.current = 0;
        if (mountedRef.current) {
          setIsPending(false);
        }
        throw error;
      }

      if (result && typeof (result as Promise<T>).then === 'function') {
        if (mountedRef.current) {
          setIsPending(true);
        }
        return (result as Promise<T>).finally(() => {
          busyRef.current = false;
          if (mountedRef.current) {
            setIsPending(false);
          }
        });
      }

      busyRef.current = false;
      return result;
    },
    [cooldownMs, enabled, scheduleCooldownClear],
  );

  const reset = useCallback(() => {
    busyRef.current = false;
    cooldownUntilRef.current = 0;
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (mountedRef.current) {
      setIsPending(false);
    }
  }, []);

  const isLocked = useCallback((): boolean => {
    return busyRef.current || Date.now() < cooldownUntilRef.current;
  }, []);

  return { run, isPending, isLocked, reset };
}
