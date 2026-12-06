import "server-only";

import { db } from "@/src/lib/db";

// Cleanup runs on a small share of calls and never makes the caller wait.
const CLEANUP_PROBABILITY = 0.01;
const CLEANUP_MIN_AGE_MS = 24 * 60 * 60 * 1000;

// "<action>:<subject>" where the subject is a user id or "ip:<address>".
const KEY_PATTERN = /^[a-z0-9-]+:[A-Za-z0-9_.:-]+$/;

export type RateLimitPolicy = { limit: number; windowMs: number };

export type RateLimitResult = { ok: boolean; retryAfterMs: number };

// The query returns one row; the driver may hand back numbers or bigints, and a
// timestamp either as a Date or as a string.
type RateLimitRow = {
  count: number | bigint;
  resetAt: Date | string;
};

/** Key of a request made by a signed-in user. */
export function userRateLimitKey(action: string, userId: string): string {
  return `${action}:${userId}`;
}

/** Key of a request without a user, limited by the client address. */
export function ipRateLimitKey(action: string, ip: string): string {
  return `${action}:ip:${ip}`;
}

// These are programming errors, not user errors: a bad call must fail loudly
// before any query runs instead of silently limiting the wrong key.
function assertValidInput(key: string, { limit, windowMs }: RateLimitPolicy): void {
  if (!KEY_PATTERN.test(key)) {
    throw new Error(
      `Invalid rate limit key "${key}": use "<action>:<subject>".`,
    );
  }

  if (!Number.isInteger(limit) || limit <= 0) {
    throw new Error(
      `Invalid rate limit limit "${limit}": it must be a positive integer.`,
    );
  }

  if (!Number.isInteger(windowMs) || windowMs <= 0) {
    throw new Error(
      `Invalid rate limit window "${windowMs}": it must be a positive integer.`,
    );
  }
}

// The current request must not wait for this, and a failure here must not fail
// the request either: old rows only cost space.
function cleanupExpiredRows(nowMs: number): void {
  const cutoff = new Date(nowMs - CLEANUP_MIN_AGE_MS);

  void db
    .$executeRaw`DELETE FROM "appRateLimit" WHERE "resetAt" < ${cutoff}`
    .catch((error: unknown) => {
      console.error("checkRateLimit cleanup failed:", error);
    });
}

/**
 * Fixed-window rate limit kept in the shared database, because server memory is
 * not shared between requests on Vercel.
 *
 * One statement does the whole check: the conflict branch increments the row
 * Postgres itself locked, and it restarts the window when `resetAt` has passed.
 * A denied request still counts and never moves the window end.
 */
export async function checkRateLimit(
  key: string,
  policy: RateLimitPolicy,
): Promise<RateLimitResult> {
  assertValidInput(key, policy);

  const { limit, windowMs } = policy;
  const nowMs = Date.now();
  const now = new Date(nowMs);
  const resetAt = new Date(nowMs + windowMs);

  try {
    const rows = await db.$queryRaw<RateLimitRow[]>`
      INSERT INTO "appRateLimit" ("key", "count", "resetAt")
      VALUES (${key}, 1, ${resetAt})
      ON CONFLICT ("key") DO UPDATE SET
        "count" = CASE WHEN "appRateLimit"."resetAt" <= ${now} THEN 1 ELSE "appRateLimit"."count" + 1 END,
        "resetAt" = CASE WHEN "appRateLimit"."resetAt" <= ${now} THEN ${resetAt} ELSE "appRateLimit"."resetAt" END
      RETURNING "count", "resetAt"
    `;

    const row = rows[0];
    if (!row) {
      throw new Error("the rate limit upsert returned no row");
    }

    if (Math.random() < CLEANUP_PROBABILITY) cleanupExpiredRows(nowMs);

    if (Number(row.count) <= limit) {
      return { ok: true, retryAfterMs: 0 };
    }

    const resetMs = new Date(row.resetAt).getTime();

    return { ok: false, retryAfterMs: Math.max(0, resetMs - nowMs) };
  } catch (error) {
    // A broken limiter must never block real work: let the request through and
    // report the cause once.
    console.error("checkRateLimit failed:", error);

    return { ok: true, retryAfterMs: 0 };
  }
}
