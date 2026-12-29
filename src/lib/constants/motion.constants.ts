export type CubicBezier = [number, number, number, number];

/** Durations in seconds. Keep in sync with the CSS tokens in globals.css. */
export const MOTION_DURATION = {
  fast: 0.15,
  base: 0.24,
  exit: 0.18,
  sheetOpen: 0.3,
  sheetClose: 0.2,
  indicator: 0.3,
} as const;

/** Cubic-bezier curves. Keep in sync with the CSS tokens in globals.css. */
export const MOTION_EASE: Record<"enter" | "exit", CubicBezier> = {
  enter: [0.2, 0, 0, 1],
  exit: [0.4, 0, 1, 1],
};
