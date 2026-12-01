import { beforeEach, describe, expect, it, vi } from "vitest";

import { getCachedPendingPostsCount } from "@/src/lib/cache/pending-posts.cache";
import { PENDING_POSTS_CACHE_TAG } from "@/src/lib/constants/cache-tags.constants";

const { cacheTagMock, cacheLifeMock, countPendingPostsMock } = vi.hoisted(
  () => ({
    cacheTagMock: vi.fn<(tag: string) => void>(),
    cacheLifeMock: vi.fn<(profile: string) => void>(),
    countPendingPostsMock: vi.fn<() => Promise<number>>(),
  }),
);

vi.mock("next/cache", () => ({
  cacheTag: cacheTagMock,
  cacheLife: cacheLifeMock,
}));

vi.mock("@/src/lib/db/post-counts", () => ({
  countPendingPosts: countPendingPostsMock,
}));

// The marker package throws outside the react-server condition, which the test
// environment does not use.
vi.mock("server-only", () => ({}));

beforeEach(() => {
  vi.clearAllMocks();
  countPendingPostsMock.mockResolvedValue(4);
});

describe("getCachedPendingPostsCount", () => {
  it("tags the count with the pending posts tag", async () => {
    await expect(getCachedPendingPostsCount()).resolves.toBe(4);

    expect(countPendingPostsMock).toHaveBeenCalledTimes(1);
    expect(cacheTagMock).toHaveBeenCalledWith(PENDING_POSTS_CACHE_TAG);
  });

  it("keeps the count for minutes", async () => {
    await getCachedPendingPostsCount();

    expect(cacheLifeMock).toHaveBeenCalledWith("minutes");
  });

  it("returns an empty queue as zero", async () => {
    countPendingPostsMock.mockResolvedValue(0);

    await expect(getCachedPendingPostsCount()).resolves.toBe(0);
  });
});
