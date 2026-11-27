import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { RateLimitInput } from "@/src/lib/rate-limit";
import { checkRateLimit } from "@/src/lib/rate-limit";

const { queryRawMock } = vi.hoisted(() => ({
  queryRawMock:
    vi.fn<
      (query: TemplateStringsArray, ...values: unknown[]) => Promise<unknown>
    >(),
}));

vi.mock("@/src/lib/db", () => ({ db: { $queryRaw: queryRawMock } }));

// The marker package throws outside the react-server condition, which the test
// environment does not use.
vi.mock("server-only", () => ({}));

const NOW_MS = 1_000_000_000_000;

const VALID_INPUT: RateLimitInput = {
  action: "create-post",
  subject: "user_1",
  limit: 5,
  windowSeconds: 600,
};

function resolveRow(row: {
  count: number;
  lastRequest: number | bigint;
}): void {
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
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("checkRateLimit", () => {
  it("allows a request while the count is below the limit", async () => {
    resolveRow({ count: 1, lastRequest: BigInt(NOW_MS) });

    await expect(checkRateLimit(VALID_INPUT)).resolves.toEqual({
      allowed: true,
    });
  });

  it("allows exactly the limit and denies the next request", async () => {
    resolveRow({ count: VALID_INPUT.limit, lastRequest: NOW_MS });

    await expect(checkRateLimit(VALID_INPUT)).resolves.toEqual({
      allowed: true,
    });

    resolveRow({ count: VALID_INPUT.limit + 1, lastRequest: NOW_MS });

    const denied = await checkRateLimit(VALID_INPUT);

    expect(denied.allowed).toBe(false);
  });

  it("reports the seconds left in the window when denied", async () => {
    resolveRow({ count: 6, lastRequest: BigInt(NOW_MS - 100_000) });

    await expect(checkRateLimit(VALID_INPUT)).resolves.toEqual({
      allowed: false,
      retryAfterSeconds: 500,
    });
  });

  it("never reports a retry window below one second", async () => {
    resolveRow({ count: 6, lastRequest: BigInt(NOW_MS - 700_000) });

    await expect(checkRateLimit(VALID_INPUT)).resolves.toEqual({
      allowed: false,
      retryAfterSeconds: 1,
    });
  });

  it("builds the key from the app prefix, the action and the subject", async () => {
    resolveRow({ count: 1, lastRequest: NOW_MS });

    await checkRateLimit({
      action: "create-comment",
      subject: "user_42",
      limit: 30,
      windowSeconds: 60,
    });

    const [key] = lastQueryValues();

    expect(key).toBe("app:create-comment:user_42");
  });

  it("passes the window bounds to the query as bigints", async () => {
    resolveRow({ count: 1, lastRequest: NOW_MS });

    await checkRateLimit({ ...VALID_INPUT, windowSeconds: 60 });

    const timeValues = lastQueryValues().slice(1);

    expect(timeValues.length).toBeGreaterThan(0);
    expect(timeValues.every((value) => typeof value === "bigint")).toBe(true);
    expect(timeValues).toContain(BigInt(NOW_MS));
    expect(timeValues).toContain(BigInt(NOW_MS - 60_000));
  });

  it("denies the request and logs once when the query fails", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    queryRawMock.mockRejectedValue(new Error("connection lost"));

    await expect(checkRateLimit(VALID_INPUT)).resolves.toEqual({
      allowed: false,
      retryAfterSeconds: 60,
    });
    expect(errorSpy).toHaveBeenCalledTimes(1);
  });

  it("denies the request and logs once when no row comes back", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    queryRawMock.mockResolvedValue([]);

    await expect(checkRateLimit(VALID_INPUT)).resolves.toEqual({
      allowed: false,
      retryAfterSeconds: 60,
    });
    expect(errorSpy).toHaveBeenCalledTimes(1);
  });

  it("throws on invalid arguments without querying the database", async () => {
    const invalidInputs: RateLimitInput[] = [
      { ...VALID_INPUT, action: "Create-Post" },
      { ...VALID_INPUT, action: "create:post" },
      { ...VALID_INPUT, subject: "" },
      { ...VALID_INPUT, subject: "user:1" },
      { ...VALID_INPUT, limit: 0 },
      { ...VALID_INPUT, limit: 1.5 },
      { ...VALID_INPUT, windowSeconds: -1 },
    ];

    for (const input of invalidInputs) {
      await expect(checkRateLimit(input)).rejects.toThrow();
    }

    expect(queryRawMock).not.toHaveBeenCalled();
  });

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
