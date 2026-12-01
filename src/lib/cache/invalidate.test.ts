import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  invalidatePendingPosts,
  invalidatePostCaches,
  invalidatePublicPosts,
} from "@/src/lib/cache/invalidate";
import {
  PENDING_POSTS_CACHE_TAG,
  PUBLIC_POSTS_CACHE_TAG,
} from "@/src/lib/constants/cache-tags.constants";

const { updateTagMock } = vi.hoisted(() => ({
  updateTagMock: vi.fn<(tag: string) => void>(),
}));

vi.mock("next/cache", () => ({ updateTag: updateTagMock }));

// The marker package throws outside the react-server condition, which the test
// environment does not use.
vi.mock("server-only", () => ({}));

beforeEach(() => {
  vi.clearAllMocks();
});

describe("invalidatePublicPosts", () => {
  it("expires the public posts tag", () => {
    invalidatePublicPosts();

    expect(updateTagMock).toHaveBeenCalledTimes(1);
    expect(updateTagMock).toHaveBeenCalledWith(PUBLIC_POSTS_CACHE_TAG);
  });
});

describe("invalidatePendingPosts", () => {
  it("expires the pending count tag", () => {
    invalidatePendingPosts();

    expect(updateTagMock).toHaveBeenCalledTimes(1);
    expect(updateTagMock).toHaveBeenCalledWith(PENDING_POSTS_CACHE_TAG);
  });
});

describe("invalidatePostCaches", () => {
  it("expires both post tags", () => {
    invalidatePostCaches();

    expect(updateTagMock).toHaveBeenCalledTimes(2);
    expect(updateTagMock).toHaveBeenCalledWith(PUBLIC_POSTS_CACHE_TAG);
    expect(updateTagMock).toHaveBeenCalledWith(PENDING_POSTS_CACHE_TAG);
  });
});
