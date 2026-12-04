// The daily signup chart is CSS only, so its bar heights are computed here
// and tested apart from the markup.

import type { DailySignupPoint } from "@/src/lib/types/admin-overview.types";

// A day without signups still shows a visible bar.
export const MIN_BAR_HEIGHT = 10;
export const MAX_BAR_HEIGHT = 100;

/**
 * Percent heights, one per point and in the same order. Every value stays
 * within [MIN_BAR_HEIGHT, MAX_BAR_HEIGHT] and is never NaN, even when every
 * day is zero or the list is empty.
 */
export function getSignupBarHeights(
  points: readonly Pick<DailySignupPoint, "count">[],
): number[] {
  const max = points.reduce(
    (current, point) => Math.max(current, point.count),
    0,
  );

  return points.map((point) => {
    if (max <= 0) return MIN_BAR_HEIGHT;

    // A count is never above the maximum, so the ratio is within [0, 1].
    const height = (Math.max(0, point.count) / max) * MAX_BAR_HEIGHT;
    return Math.max(MIN_BAR_HEIGHT, height);
  });
}
