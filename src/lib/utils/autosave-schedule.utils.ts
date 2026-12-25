// Pure timing rules of the draft autosave hook. Kept free of React and
// timers so the schedule can be unit tested.

/** Quiet period after the last change before an autosave starts. */
export const AUTOSAVE_DEBOUNCE_MS = 10_000;
/** Longest continuous typing streak before an autosave must start. */
export const AUTOSAVE_MAX_WAIT_MS = 60_000;
/** Smallest allowed gap between two autosave request starts. */
export const AUTOSAVE_MIN_INTERVAL_MS = 15_000;
/** Retry delay after a failed autosave, unless the author changes something. */
export const AUTOSAVE_RETRY_MS = 60_000;
/** Wait after the server reports the autosave rate limit. */
export const AUTOSAVE_RATE_LIMIT_WAIT_MS = 5 * 60_000;

export type AutosaveClock = {
  /** Current time in ms. */
  now: number;
  /** Start of the current unsaved streak, or null for a fresh streak. */
  batchStartAt: number | null;
  /** Start time of the last request, or null when none was sent yet. */
  lastRequestAt: number | null;
};

/**
 * Delay in ms before the next autosave for a change made at `now`.
 * It waits 10s after the last change, never more than 60s from the start of
 * the streak, and never sends earlier than 15s after the previous request.
 */
export function getAutosaveDelay(clock: AutosaveClock): number {
  const batchStartAt = clock.batchStartAt ?? clock.now;
  const debounceAt = clock.now + AUTOSAVE_DEBOUNCE_MS;
  const maxWaitAt = batchStartAt + AUTOSAVE_MAX_WAIT_MS;
  const minIntervalAt =
    clock.lastRequestAt === null
      ? Number.NEGATIVE_INFINITY
      : clock.lastRequestAt + AUTOSAVE_MIN_INTERVAL_MS;

  const target = Math.max(
    Math.min(debounceAt, maxWaitAt),
    minIntervalAt,
  );

  return Math.max(0, target - clock.now);
}
