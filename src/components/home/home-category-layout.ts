/** Matches the six tiles of the home design; the index page shows all. */
export const HOME_CATEGORY_LIMIT = 6;

export type HomeCategoryTone = "tinted" | "surface" | "notebook";

export type HomeCategoryTileLayout = {
  /** Grid span classes of this tile at the larger breakpoints. */
  spanClass: string;
  /** Background tone, chosen by the tile position. */
  tone: HomeCategoryTone;
  /** Large tiles get more padding and a bigger heading on desktop. */
  large: boolean;
};

export type HomeCategoryLayout = {
  gridClass: string;
  tiles: HomeCategoryTileLayout[];
};

const BASE_GRID = "grid grid-cols-1 gap-grid";

// Tones follow the design by position: the first (and, with six tiles, the
// last) tile is tinted, and the middle small tiles use the notebook surface.
const TONES: readonly HomeCategoryTone[] = [
  "tinted",
  "surface",
  "notebook",
  "notebook",
  "surface",
  "tinted",
];

type LayoutSpec = {
  columnsClass: string;
  spans: string[];
  large: number[];
};

// Fixed pattern per tile count. Each span list fills the grid with no holes:
// at md the tiles pair up, and at lg the large tiles take two columns.
const LAYOUT_SPECS: Record<number, LayoutSpec> = {
  1: {
    columnsClass: "md:grid-cols-2",
    spans: [""],
    large: [0],
  },
  2: {
    columnsClass: "md:grid-cols-2",
    spans: ["", ""],
    large: [0],
  },
  3: {
    columnsClass: "md:grid-cols-3",
    spans: ["", "", ""],
    large: [0],
  },
  4: {
    columnsClass: "md:grid-cols-2 lg:grid-cols-4",
    spans: ["", "", "", ""],
    large: [0],
  },
  5: {
    columnsClass: "md:grid-cols-2 lg:grid-cols-4",
    spans: [
      "md:col-span-2 lg:col-span-2",
      "",
      "",
      "lg:col-span-2",
      "lg:col-span-2",
    ],
    large: [0, 3, 4],
  },
  6: {
    columnsClass: "md:grid-cols-2 lg:grid-cols-4",
    spans: [
      "md:col-span-2 lg:col-span-2",
      "",
      "",
      "",
      "",
      "md:col-span-2 lg:col-span-2",
    ],
    large: [0, 5],
  },
};

export function getHomeCategoryLayout(count: number): HomeCategoryLayout {
  const safeCount = Math.min(Math.max(count, 1), HOME_CATEGORY_LIMIT);
  const spec = LAYOUT_SPECS[safeCount];

  if (spec === undefined) {
    return { gridClass: `${BASE_GRID} md:grid-cols-2`, tiles: [] };
  }

  return {
    gridClass: `${BASE_GRID} ${spec.columnsClass}`,
    tiles: spec.spans.map((spanClass, index) => ({
      spanClass,
      tone: TONES[index] ?? "surface",
      large: spec.large.includes(index),
    })),
  };
}
