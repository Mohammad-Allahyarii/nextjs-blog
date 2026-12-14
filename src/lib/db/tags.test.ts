import { beforeEach, describe, expect, it, vi } from "vitest";

import { resolveTagIds } from "@/src/lib/db/tags";

type FindManyArgs = { where?: unknown; select?: unknown };

const { tagFindManyMock, tagCreateManyMock, tagAliasFindManyMock } = vi.hoisted(
  () => ({
    tagFindManyMock: vi.fn<(args: FindManyArgs) => Promise<unknown[]>>(),
    tagCreateManyMock:
      vi.fn<(args: { data: unknown[]; skipDuplicates?: boolean }) => Promise<{ count: number }>>(),
    tagAliasFindManyMock:
      vi.fn<(args: FindManyArgs) => Promise<unknown[]>>(),
  }),
);

vi.mock("@/src/lib/db", () => ({
  db: {
    tag: { findMany: tagFindManyMock, createMany: tagCreateManyMock },
    tagAlias: { findMany: tagAliasFindManyMock },
  },
}));

// The marker package throws outside the react-server condition, which the test
// environment does not use.
vi.mock("server-only", () => ({}));

beforeEach(() => {
  vi.clearAllMocks();
  tagFindManyMock.mockResolvedValue([]);
  tagAliasFindManyMock.mockResolvedValue([]);
  tagCreateManyMock.mockResolvedValue({ count: 0 });
});

describe("resolveTagIds", () => {
  it("returns nothing for an empty list without a query", async () => {
    await expect(resolveTagIds([])).resolves.toEqual([]);
    expect(tagFindManyMock).not.toHaveBeenCalled();
  });

  it("resolves a key through the tag slug", async () => {
    tagFindManyMock.mockResolvedValueOnce([{ id: 3, slug: "react" }]);

    await expect(
      resolveTagIds([{ key: "react", name: "React" }]),
    ).resolves.toEqual([3]);
    expect(tagCreateManyMock).not.toHaveBeenCalled();
  });

  it("resolves a key through an alias", async () => {
    tagAliasFindManyMock.mockResolvedValueOnce([{ key: "vue", tagId: 7 }]);

    await expect(resolveTagIds([{ key: "vue", name: "Vue" }])).resolves.toEqual(
      [7],
    );
    expect(tagCreateManyMock).not.toHaveBeenCalled();
  });

  it("creates a missing tag without the suggestion flag and reads it back", async () => {
    tagFindManyMock
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([{ id: 9, slug: "vue" }]);
    tagCreateManyMock.mockResolvedValueOnce({ count: 1 });

    await expect(resolveTagIds([{ key: "vue", name: "Vue" }])).resolves.toEqual(
      [9],
    );
    expect(tagCreateManyMock).toHaveBeenCalledWith({
      data: [{ name: "Vue", slug: "vue", isSuggested: false }],
      skipDuplicates: true,
    });
  });

  it("creates a repeated key once", async () => {
    tagFindManyMock
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([{ id: 9, slug: "vue" }]);

    await resolveTagIds([
      { key: "vue", name: "Vue" },
      { key: "vue", name: "vue" },
    ]);

    expect(tagCreateManyMock).toHaveBeenCalledWith({
      data: [{ name: "Vue", slug: "vue", isSuggested: false }],
      skipDuplicates: true,
    });
  });

  it("returns one id when two keys point at the same tag", async () => {
    tagFindManyMock.mockResolvedValueOnce([{ id: 3, slug: "react" }]);
    tagAliasFindManyMock.mockResolvedValueOnce([{ key: "reactjs", tagId: 3 }]);

    await expect(
      resolveTagIds([
        { key: "react", name: "React" },
        { key: "reactjs", name: "ReactJS" },
      ]),
    ).resolves.toEqual([3]);
  });

  it("skips a key that could not be stored", async () => {
    tagCreateManyMock.mockResolvedValueOnce({ count: 0 });

    await expect(resolveTagIds([{ key: "vue", name: "Vue" }])).resolves.toEqual(
      [],
    );
  });

  it("keeps the submitted order", async () => {
    tagFindManyMock.mockResolvedValueOnce([
      { id: 5, slug: "n" },
      { id: 2, slug: "r" },
    ]);

    await expect(
      resolveTagIds([
        { key: "r", name: "R" },
        { key: "n", name: "N" },
      ]),
    ).resolves.toEqual([2, 5]);
  });
});
