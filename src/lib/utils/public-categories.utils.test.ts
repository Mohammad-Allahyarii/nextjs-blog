import { describe, expect, it } from "vitest";

import { MAX_FILTER_CATEGORIES } from "@/src/lib/constants/taxonomy.constants";
import type { PublicCategory } from "@/src/lib/types/public-category.types";
import {
  buildFilterChips,
  findPublicCategory,
  selectCategoryGridItems,
  selectFilterCategories,
} from "@/src/lib/utils/public-categories.utils";

function category(overrides: Partial<PublicCategory>): PublicCategory {
  return {
    id: 1,
    name: "دسته",
    slug: "category",
    description: null,
    coverImage: null,
    showInFilter: true,
    publishedPostCount: 1,
    ...overrides,
  };
}

const REACT = category({ id: 1, name: "ری‌اکت", slug: "react", publishedPostCount: 5 });
const NEXT = category({ id: 2, name: "نکست", slug: "next", publishedPostCount: 9 });
const CSS = category({ id: 3, name: "سی‌اس‌اس", slug: "css", publishedPostCount: 5 });

describe("findPublicCategory", () => {
  it("matches the slug exactly", () => {
    expect(findPublicCategory([REACT, NEXT], "next")).toBe(NEXT);
    expect(findPublicCategory([REACT, NEXT], "NEXT")).toBeNull();
    expect(findPublicCategory([REACT, NEXT], "missing")).toBeNull();
  });
});

describe("selectFilterCategories", () => {
  it("sorts by published count, then by the Persian name", () => {
    const result = selectFilterCategories([REACT, NEXT, CSS]);

    // ری‌اکت comes before سی‌اس‌اس in the Persian alphabet, so the tie keeps that order.
    expect(result.map((item) => item.slug)).toEqual(["next", "react", "css"]);
  });

  it("hides a category without published posts", () => {
    const empty = category({ slug: "empty", publishedPostCount: 0 });

    expect(selectFilterCategories([REACT, empty])).toEqual([REACT]);
  });

  it("hides a category that is not marked for the filter", () => {
    const hidden = category({ slug: "hidden", showInFilter: false });

    expect(selectFilterCategories([REACT, hidden])).toEqual([REACT]);
  });

  it("caps the list at the filter limit", () => {
    const many = Array.from({ length: MAX_FILTER_CATEGORIES + 3 }, (_, index) =>
      category({
        id: index + 10,
        name: `دسته ${index}`,
        slug: `slug-${index}`,
        publishedPostCount: index + 1,
      }),
    );

    const result = selectFilterCategories(many);

    expect(result).toHaveLength(MAX_FILTER_CATEGORIES);
    expect(result[0]?.publishedPostCount).toBe(MAX_FILTER_CATEGORIES + 3);
  });

  it("does not mutate its input", () => {
    const input = [REACT, NEXT, CSS];
    const snapshot = [...input];

    selectFilterCategories(input);

    expect(input).toEqual(snapshot);
  });
});

describe("selectCategoryGridItems", () => {
  it("keeps a category that is not marked for the filter", () => {
    const hidden = category({ slug: "hidden", showInFilter: false });

    expect(
      selectCategoryGridItems([REACT, hidden]).map((item) => item.slug),
    ).toEqual(["react", "hidden"]);
  });

  it("drops the categories without published posts and sorts the rest", () => {
    const empty = category({ slug: "empty", publishedPostCount: 0 });

    expect(
      selectCategoryGridItems([REACT, empty, NEXT]).map((item) => item.slug),
    ).toEqual(["next", "react"]);
  });

  it("does not mutate its input", () => {
    const input = [REACT, NEXT];
    const snapshot = [...input];

    selectCategoryGridItems(input);

    expect(input).toEqual(snapshot);
  });
});

describe("buildFilterChips", () => {
  it("marks no chip when the list is not filtered", () => {
    const chips = buildFilterChips([REACT, NEXT], null);

    expect(chips).toEqual([
      { slug: "next", name: "نکست", isActive: false },
      { slug: "react", name: "ری‌اکت", isActive: false },
    ]);
  });

  it("keeps the position of an active chip inside the list", () => {
    const chips = buildFilterChips([REACT, NEXT], "react");

    expect(chips.map((chip) => chip.slug)).toEqual(["next", "react"]);
    expect(chips[1]?.isActive).toBe(true);
    expect(chips[0]?.isActive).toBe(false);
  });

  it("puts an active category outside the list first", () => {
    const hidden = category({ slug: "hidden", showInFilter: false });

    const chips = buildFilterChips([REACT, NEXT, hidden], "hidden");

    expect(chips[0]).toEqual({ slug: "hidden", name: "دسته", isActive: true });
    expect(chips.map((chip) => chip.slug)).toEqual(["hidden", "next", "react"]);
  });

  it("adds nothing for an unknown slug", () => {
    expect(buildFilterChips([REACT, NEXT], "missing")).toHaveLength(2);
  });

  it("does not mutate its input", () => {
    const input = [REACT, NEXT];
    const snapshot = [...input];

    buildFilterChips(input, "react");

    expect(input).toEqual(snapshot);
  });
});
