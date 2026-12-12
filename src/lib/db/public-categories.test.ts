import { beforeEach, describe, expect, it, vi } from "vitest";

import { PostStatus } from "@/src/generated/prisma/enums";
import { getPublicCategories } from "@/src/lib/db/public-categories";

type CategoryQueryArgs = {
  orderBy?: unknown;
  select?: Record<string, unknown>;
};

const { categoryFindManyMock } = vi.hoisted(() => ({
  categoryFindManyMock: vi.fn<(args: CategoryQueryArgs) => Promise<unknown[]>>(),
}));

vi.mock("@/src/lib/db", () => ({
  db: { category: { findMany: categoryFindManyMock } },
}));

// The marker package throws outside the react-server condition, which the test
// environment does not use.
vi.mock("server-only", () => ({}));

const VISIBILITY = {
  status: PostStatus.PUBLISHED,
  publishedAt: { not: null },
};

const ROW = {
  id: 3,
  name: "React",
  slug: "react",
  description: "درباره‌ی ری‌اکت",
  coverImage: null,
  showInFilter: true,
  _count: { posts: 4 },
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("getPublicCategories", () => {
  it("maps the filtered count to publishedPostCount", async () => {
    categoryFindManyMock.mockResolvedValue([ROW]);

    await expect(getPublicCategories()).resolves.toEqual([
      {
        id: 3,
        name: "React",
        slug: "react",
        description: "درباره‌ی ری‌اکت",
        coverImage: null,
        showInFilter: true,
        publishedPostCount: 4,
      },
    ]);
  });

  it("counts only published posts, inside the same query", async () => {
    categoryFindManyMock.mockResolvedValue([ROW]);

    await getPublicCategories();

    expect(categoryFindManyMock).toHaveBeenCalledTimes(1);
    expect(categoryFindManyMock).toHaveBeenCalledWith(
      expect.objectContaining({
        select: expect.objectContaining({
          _count: { select: { posts: { where: VISIBILITY } } },
        }),
      }),
    );
  });

  it("reads the display columns of the public pages", async () => {
    categoryFindManyMock.mockResolvedValue([]);

    await getPublicCategories();

    expect(categoryFindManyMock).toHaveBeenCalledWith(
      expect.objectContaining({
        select: expect.objectContaining({
          id: true,
          name: true,
          slug: true,
          description: true,
          coverImage: true,
          showInFilter: true,
        }),
      }),
    );
  });
});
