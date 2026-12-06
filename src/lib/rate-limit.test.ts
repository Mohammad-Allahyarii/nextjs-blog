import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { RateLimitPolicy } from "@/src/lib/rate-limit";
import {
  checkRateLimit,
  ipRateLimitKey,
  userRateLimitKey,
} from "@/src/lib/rate-limit";

const { queryRawMock, executeRawMock } = vi.hoisted(() => ({
  queryRawMock:
    vi.fn<
      (query: TemplateStringsArray, ...values: unknown[]) => Promise<unknown>
    >(),
  executeRawMock:
    vi.fn<
      (query: TemplateStringsArray, ...values: unknown[]) => Promise<unknown>
    >(),
}));

vi.mock("@/src/lib/db", () => ({
  db: { $queryRaw: queryRawMock, $executeRaw: executeRawMock },
}));

// The marker package throws outside the react-server condition, which the test
// environment does not use.
vi.mock("server-only", () => ({}));

const NOW_MS = 1_000_000_000_000;
const WINDOW_MS = 10 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const POLICY: RateLimitPolicy = { limit: 5, windowMs: WINDOW_MS };
const KEY = "post:create:user_1";

function resolveRow(row: { count: number | bigint; resetAt: Date | string }) {
  queryRawMock.mockResolvedValue([row]);
}

function lastQueryValues(): unknown[] {
  const call = queryRawMock.mock.calls.at(-1);

  if (!call) throw new Error("checkRateLimit did not query the database");

  const [, ...values] = call;

  return values;
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW_MS);

  queryRawMock.mockReset();
  executeRawMock.mockReset();
  executeRawMock.mockResolvedValue([]);

  // Cleanup runs on a small share of calls; keep it off unless a test wants it.
  vi.spyOn(Math, "random").mockReturnValue(0.5);
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("checkRateLimit", () => {
  it("allows a request under the limit", async () => {
    resolveRow({ count: 1, resetAt: new Date(NOW_MS + WINDOW_MS) });

    await expect(checkRateLimit(KEY, POLICY)).resolves.toEqual({
      ok: true,
      retryAfterMs: 0,
    });
  });

  it("allows exactly the limit and denies the request after it", async () => {
    resolveRow({ count: POLICY.limit, resetAt: new Date(NOW_MS + WINDOW_MS) });

    await expect(checkRateLimit(KEY, POLICY)).resolves.toEqual({
      ok: true,
      retryAfterMs: 0,
    });

    resolveRow({
      count: POLICY.limit + 1,
      resetAt: new Date(NOW_MS + WINDOW_MS),
    });

    await expect(checkRateLimit(KEY, POLICY)).resolves.toEqual({
      ok: false,
      retryAfterMs: WINDOW_MS,
    });
  });

  it("reads a bigint count and a string reset date", async () => {
    resolveRow({
      count: BigInt(POLICY.limit + 1),
      resetAt: new Date(NOW_MS + 1_000).toISOString(),
    });

    await expect(checkRateLimit(KEY, POLICY)).resolves.toEqual({
      ok: false,
      retryAfterMs: 1_000,
    });
  });

  it("never reports a negative retry window", async () => {
    resolveRow({ count: 6, resetAt: new Date(NOW_MS - 5_000) });

    await expect(checkRateLimit(KEY, POLICY)).resolves.toEqual({
      ok: false,
      retryAfterMs: 0,
    });
  });

  it("passes the key and the window bounds to one statement", async () => {
    resolveRow({ count: 1, resetAt: new Date(NOW_MS + WINDOW_MS) });

    await checkRateLimit(KEY, POLICY);

    const values = lastQueryValues();

    expect(values[0]).toBe(KEY);
    expect(values).toContainEqual(new Date(NOW_MS));
    expect(values).toContainEqual(new Date(NOW_MS + WINDOW_MS));
  });

  it("fails open and logs once when the query fails", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    queryRawMock.mockRejectedValue(new Error("connection lost"));

    await expect(checkRateLimit(KEY, POLICY)).resolves.toEqual({
      ok: true,
      retryAfterMs: 0,
    });
    expect(errorSpy).toHaveBeenCalledTimes(1);
  });

  it("fails open and logs once when no row comes back", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    queryRawMock.mockResolvedValue([]);

    await expect(checkRateLimit(KEY, POLICY)).resolves.toEqual({
      ok: true,
      retryAfterMs: 0,
    });
    expect(errorSpy).toHaveBeenCalledTimes(1);
  });
});

describe("row cleanup", () => {
  it("deletes the rows older than a day on a small share of calls", async () => {
    vi.mocked(Math.random).mockReturnValue(0);
    resolveRow({ count: 1, resetAt: new Date(NOW_MS + WINDOW_MS) });

    await checkRateLimit(KEY, POLICY);

    expect(executeRawMock).toHaveBeenCalledTimes(1);

    const [, cutoff] = executeRawMock.mock.calls[0] ?? [];

    expect(cutoff).toEqual(new Date(NOW_MS - DAY_MS));
  });

  it("deletes nothing on a normal call", async () => {
    resolveRow({ count: 1, resetAt: new Date(NOW_MS + WINDOW_MS) });

    await checkRateLimit(KEY, POLICY);

    expect(executeRawMock).not.toHaveBeenCalled();
  });
});

describe("rate limit keys", () => {
  it("builds a key per user", () => {
    expect(userRateLimitKey("post:create", "user_42")).toBe(
      "post:create:user_42",
    );
    expect(userRateLimitKey("comment:create", "user_42")).toBe(
      "comment:create:user_42",
    );
  });

  it("builds an address key under the ip subject", () => {
    expect(ipRateLimitKey("comments:page", "203.0.113.7")).toBe(
      "comments:page:ip:203.0.113.7",
    );
  });
});

describe("invalid arguments", () => {
  const invalidInputs: [string, RateLimitPolicy][] = [
    ["", POLICY],
    ["post-create", POLICY],
    ["Post:create:user_1", POLICY],
    ["post:create:user 1", POLICY],
    [KEY, { ...POLICY, limit: 0 }],
    [KEY, { ...POLICY, limit: 1.5 }],
    [KEY, { ...POLICY, windowMs: 0 }],
    [KEY, { ...POLICY, windowMs: -1 }],
  ];

  it.each(invalidInputs)(
    "throws for %s without querying the database",
    async (key, policy) => {
      await expect(checkRateLimit(key, policy)).rejects.toThrow();
    },
  );

  it("never queries the database for an invalid call", async () => {
    for (const [key, policy] of invalidInputs) {
      await expect(checkRateLimit(key, policy)).rejects.toThrow();
    }

    expect(queryRawMock).not.toHaveBeenCalled();
  });
});

describe("source safety", () => {
  it("never builds SQL with raw or unsafe helpers", () => {
    const sourcePath = fileURLToPath(
      new URL("./rate-limit.ts", import.meta.url),
    );
    const source = readFileSync(sourcePath, "utf8");

    for (const forbidden of [
      "$queryRawUnsafe",
      "$executeRawUnsafe",
      "Prisma.raw",
    ]) {
      expect(source).not.toContain(forbidden);
    }
  });
});
