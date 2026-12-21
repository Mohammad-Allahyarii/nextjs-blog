import { describe, expect, it } from "vitest";

import {
  HOME_CATEGORY_LIMIT,
  getHomeCategoryLayout,
} from "@/src/components/home/home-category-layout";

describe("getHomeCategoryLayout", () => {
  it("returns one tile per category for every supported count", () => {
    for (let count = 1; count <= HOME_CATEGORY_LIMIT; count += 1) {
      expect(getHomeCategoryLayout(count).tiles).toHaveLength(count);
    }
  });

  it("clamps a larger count to the home limit", () => {
    expect(getHomeCategoryLayout(10).tiles).toHaveLength(HOME_CATEGORY_LIMIT);
  });

  it("uses the two large tinted tiles at the ends for six tiles", () => {
    const { gridClass, tiles } = getHomeCategoryLayout(6);

    expect(gridClass).toContain("lg:grid-cols-4");
    expect(tiles[0]).toMatchObject({
      tone: "tinted",
      large: true,
      spanClass: "md:col-span-2 lg:col-span-2",
    });
    expect(tiles[5]).toMatchObject({
      tone: "tinted",
      large: true,
      spanClass: "md:col-span-2 lg:col-span-2",
    });
    expect(tiles.slice(1, 5).every((tile) => !tile.large)).toBe(true);
  });

  it("fills the grid without holes for five tiles", () => {
    const { tiles } = getHomeCategoryLayout(5);
    const lgSpans = tiles.map((tile) =>
      tile.spanClass.includes("lg:col-span-2") ? 2 : 1,
    );

    expect(lgSpans.reduce((sum, span) => sum + span, 0)).toBe(8);
  });

  it("keeps a single tile at one column", () => {
    const { gridClass, tiles } = getHomeCategoryLayout(1);

    expect(gridClass).toBe("grid grid-cols-1 gap-grid md:grid-cols-2");
    expect(tiles[0]?.spanClass).toBe("");
  });
});
