import { describe, expect, it } from "vitest";

import {
  getSignupBarHeights,
  MAX_BAR_HEIGHT,
  MIN_BAR_HEIGHT,
} from "@/src/lib/utils/admin-overview-chart";

describe("getSignupBarHeights", () => {
  it("gives every bar the minimum height when all counts are zero", () => {
    const heights = getSignupBarHeights([
      { count: 0 },
      { count: 0 },
      { count: 0 },
    ]);

    expect(heights).toEqual([
      MIN_BAR_HEIGHT,
      MIN_BAR_HEIGHT,
      MIN_BAR_HEIGHT,
    ]);
  });

  it("scales a single value to the maximum height", () => {
    expect(getSignupBarHeights([{ count: 4 }])).toEqual([MAX_BAR_HEIGHT]);
  });

  it("returns a height per point within the minimum and the maximum", () => {
    const heights = getSignupBarHeights([
      { count: 0 },
      { count: 2 },
      { count: 4 },
      { count: 8 },
    ]);

    expect(heights).toHaveLength(4);

    for (const height of heights) {
      expect(Number.isNaN(height)).toBe(false);
      expect(height).toBeGreaterThanOrEqual(MIN_BAR_HEIGHT);
      expect(height).toBeLessThanOrEqual(MAX_BAR_HEIGHT);
    }

    expect(heights[3]).toBe(MAX_BAR_HEIGHT);
    expect(heights[2]).toBeCloseTo(MAX_BAR_HEIGHT / 2);
    expect(heights[0]).toBe(MIN_BAR_HEIGHT);
  });

  it("returns an empty list when there is no point", () => {
    expect(getSignupBarHeights([])).toEqual([]);
  });

  it("never returns NaN for a mixed list", () => {
    const heights = getSignupBarHeights([
      { count: 0 },
      { count: 0 },
      { count: 3 },
    ]);

    for (const height of heights) {
      expect(Number.isFinite(height)).toBe(true);
    }
  });
});
