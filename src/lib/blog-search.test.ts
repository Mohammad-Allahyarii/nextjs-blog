import { beforeEach, describe, expect, it, vi } from "vitest";

import { RATE_LIMITS } from "@/src/lib/constants/rate-limit.constants";
import type { PublicPostListResult } from "@/src/lib/types/public-post.types";

type RateLimitResult = { ok: boolean; retryAfterMs: number };

const { searchPublishedPostsMock, checkRateLimitMock, connectionMock } =
  vi.hoisted(() => ({
    searchPublishedPostsMock:
      vi.fn<
        (input: {
          page: number;
          words: readonly string[];
        }) => Promise<PublicPostListResult>
      >(),
    checkRateLimitMock:
      vi.fn<(key: string, policy: unknown) => Promise<RateLimitResult>>(),
    // The request scope of Next.js is not there in a node test, so the page's
    // opt-in to request-time rendering is a stub that records the call.
    connectionMock: vi.fn<() => Promise<void>>(),
  }));

vi.mock("server-only", () => ({}));

vi.mock("next/server", () => ({ connection: connectionMock }));

vi.mock("@/src/lib/db/public-posts", () => ({
  searchPublishedPosts: searchPublishedPostsMock,
  listPublishedPosts: vi.fn(),
  listPublishedPostSlugs: vi.fn(),
  getPublishedPostBySlug: vi.fn(),
}));

vi.mock("@/src/lib/rate-limit", () => ({
  checkRateLimit: checkRateLimitMock,
  ipRateLimitKey: (action: string, ip: string) => `${action}:ip:${ip}`,
  userRateLimitKey: (action: string, userId: string) => `${action}:${userId}`,
}));

import { loadBlogSearchPage } from "@/src/lib/blog-search";

const IP = "203.0.113.7";

const RESULT: PublicPostListResult = {
  items: [],
  total: 3,
  page: 1,
  pageCount: 1,
};

const WORDS = ["ری‌اکت"];

beforeEach(() => {
  vi.clearAllMocks();

  connectionMock.mockResolvedValue(undefined);
  checkRateLimitMock.mockResolvedValue({ ok: true, retryAfterMs: 0 });
  searchPublishedPostsMock.mockResolvedValue(RESULT);
});

describe("loadBlogSearchPage", () => {
  it("counts the search against the address and reads the page", async () => {
    const page = await loadBlogSearchPage({ page: 2, words: WORDS, ip: IP });

    expect(page).toEqual({ status: "ok", result: RESULT });
    expect(checkRateLimitMock).toHaveBeenCalledWith(
      `post:search:ip:${IP}`,
      RATE_LIMITS.postSearch,
    );
    expect(searchPublishedPostsMock).toHaveBeenCalledWith({
      page: 2,
      words: WORDS,
    });
  });

  it("waits for the request scope before the rate limit check", async () => {
    await loadBlogSearchPage({ page: 1, words: WORDS, ip: IP });

    expect(connectionMock).toHaveBeenCalledTimes(1);
    expect(connectionMock.mock.invocationCallOrder[0]).toBeLessThan(
      checkRateLimitMock.mock.invocationCallOrder[0] ?? 0,
    );
  });

  it("answers a limited address without reading the posts", async () => {
    checkRateLimitMock.mockResolvedValue({ ok: false, retryAfterMs: 60_000 });

    await expect(
      loadBlogSearchPage({ page: 1, words: WORDS, ip: IP }),
    ).resolves.toEqual({ status: "rate_limited" });

    expect(searchPublishedPostsMock).not.toHaveBeenCalled();
  });

  it("does not count a request without an address", async () => {
    const page = await loadBlogSearchPage({ page: 1, words: WORDS, ip: null });

    expect(page).toEqual({ status: "ok", result: RESULT });
    expect(checkRateLimitMock).not.toHaveBeenCalled();
  });
});
