import { beforeEach, describe, expect, it, vi } from "vitest";

import { countPendingPosts } from "@/src/lib/db/post-counts";

type CountArgs = { where: Record<string, unknown> };

const { postCountMock } = vi.hoisted(() => ({
  postCountMock: vi.fn<(args: CountArgs) => Promise<number>>(),
}));

vi.mock("@/src/lib/db", () => ({
  db: { post: { count: postCountMock } },
}));

// The marker package throws outside the react-server condition, which the test
// environment does not use.
vi.mock("server-only", () => ({}));

beforeEach(() => {
  vi.clearAllMocks();
  postCountMock.mockResolvedValue(3);
});

describe("countPendingPosts", () => {
  it("counts only the posts waiting for review", async () => {
    await expect(countPendingPosts()).resolves.toBe(3);

    expect(postCountMock).toHaveBeenCalledWith({
      where: { status: "PENDING" },
    });
  });

  it("returns zero for an empty queue", async () => {
    postCountMock.mockResolvedValue(0);

    await expect(countPendingPosts()).resolves.toBe(0);
  });
});
