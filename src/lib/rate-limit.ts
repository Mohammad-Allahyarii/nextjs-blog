import "server-only";

import { db } from "@/src/lib/db";

const KEY_PREFIX = "app";

const FAIL_CLOSED_RETRY_SECONDS = 60;

const ACTION_PATTERN = /^[a-z0-9-]+$/;
const SUBJECT_PATTERN = /^[A-Za-z0-9_-]+$/;

export type RateLimitPolicy = { limit: number; windowSeconds: number };

export type RateLimitInput = RateLimitPolicy & {
  action: string;
  subject: string;
};

export type RateLimitResult =
  | { allowed: true }
  | { allowed: false; retryAfterSeconds: number };

// The upsert returns one row; the driver may hand back numbers or bigints.
type RateLimitRow = {
  count: number | bigint;
  lastRequest: number | bigint;
};

// These are programming errors, not user errors: a bad call must fail loudly
// before any query runs instead of silently limiting the wrong key.
function assertValidInput({
  action,
  subject,
  limit,
  windowSeconds,
}: RateLimitInput): void {
  if (!ACTION_PATTERN.test(action)) {
    throw new Error(
      `Invalid rate limit action "${action}": use lowercase letters, digits and dashes only.`,
    );
  }

  if (!SUBJECT_PATTERN.test(subject)) {
    throw new Error(
      `Invalid rate limit subject "${subject}": use letters, digits, underscores and dashes only.`,
    );
  }

  if (!Number.isInteger(limit) || limit <= 0) {
    throw new Error(
      `Invalid rate limit limit "${limit}": it must be a positive integer.`,
    );
  }

  if (!Number.isInteger(windowSeconds) || windowSeconds <= 0) {
    throw new Error(
      `Invalid rate limit window "${windowSeconds}": it must be a positive integer.`,
    );
  }
}

// A database problem must never let a call through: deny it with a short fixed
// retry window and report the cause once, like the other server-side helpers.
function failClosed(error: unknown): RateLimitResult {
  const reason = error instanceof Error ? error.message : "unknown";

  console.error("checkRateLimit failed:", reason);

  return { allowed: false, retryAfterSeconds: FAIL_CLOSED_RETRY_SECONDS };
}

/**
 * Fixed-window rate limit kept in the shared database, because server memory is
 * not shared between requests on Vercel.
 *
 * Our keys are prefixed with "app:" so they never collide with the keys Better
 * Auth writes to the same table. For our keys `lastRequest` stores the START of
 * the current window in milliseconds, which is NOT how Better Auth uses that
 * column for its own keys.
 */
export async function checkRateLimit(
  input: RateLimitInput,
): Promise<RateLimitResult> {
  assertValidInput(input);

  const { action, subject, limit, windowSeconds } = input;
  const key = `${KEY_PREFIX}:${action}:${subject}`;
  const nowMs = Date.now();
  const windowStartMs = nowMs - windowSeconds * 1000;

  try {
    // One statement, so two parallel requests can never read the same old count:
    // the conflict branch increments the row Postgres itself locked. A denied
    // request still counts, but it never moves the window start.
    const rows = await db.$queryRaw<RateLimitRow[]>`
      INSERT INTO "rateLimit" ("id", "key", "count", "lastRequest")
      VALUES (gen_random_uuid()::text, ${key}, 1, ${BigInt(nowMs)})
      ON CONFLICT ("key") DO UPDATE SET
        "count" = CASE WHEN "rateLimit"."lastRequest" <= ${BigInt(windowStartMs)} THEN 1 ELSE "rateLimit"."count" + 1 END,
        "lastRequest" = CASE WHEN "rateLimit"."lastRequest" <= ${BigInt(windowStartMs)} THEN ${BigInt(nowMs)} ELSE "rateLimit"."lastRequest" END
      RETURNING "count", "lastRequest"
    `;

    const row = rows[0];
    if (!row) {
      return failClosed(new Error("the rate limit upsert returned no row"));
    }

    if (Number(row.count) <= limit) {
      return { allowed: true };
    }

    const windowStartFromRow = Number(row.lastRequest);
    const remainingMs = windowStartFromRow + windowSeconds * 1000 - nowMs;

    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil(remainingMs / 1000)),
    };
  } catch (error) {
    return failClosed(error);
  }
}
