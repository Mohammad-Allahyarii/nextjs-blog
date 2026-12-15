import { MAX_FILTER_CATEGORIES } from "@/src/lib/constants/taxonomy.constants";
import type { PublicCategory } from "@/src/lib/types/public-category.types";
import type { SearchCategorySuggestion } from "@/src/lib/types/search.types";

export type PublicCategoryChip = {
  slug: string;
  name: string;
  isActive: boolean;
};

// Persian-aware compare: a plain code-unit sort puts the alphabet in the wrong
// order, and equal counts must fall back to the name.
function compareCategories(a: PublicCategory, b: PublicCategory): number {
  if (a.publishedPostCount !== b.publishedPostCount) {
    return b.publishedPostCount - a.publishedPostCount;
  }

  return a.name.localeCompare(b.name, "fa");
}

// A copy is sorted, so the cached array never changes order under its readers.
function sortByPublishedPosts(
  categories: readonly PublicCategory[],
): PublicCategory[] {
  return [...categories].sort(compareCategories);
}

export function findPublicCategory(
  categories: PublicCategory[],
  slug: string,
): PublicCategory | null {
  return categories.find((category) => category.slug === slug) ?? null;
}

/** The chips of the /blog filter: flagged, non-empty, most used first, capped. */
export function selectFilterCategories(
  categories: PublicCategory[],
): PublicCategory[] {
  return sortByPublishedPosts(
    categories.filter(
      (category) => category.showInFilter && category.publishedPostCount > 0,
    ),
  ).slice(0, MAX_FILTER_CATEGORIES);
}

/**
 * The categories of the search dialog: not empty, most used first, capped. The
 * count travels with the row, so the dialog can show it.
 */
export function selectSearchCategories(
  categories: readonly PublicCategory[],
  limit: number,
): SearchCategorySuggestion[] {
  return sortByPublishedPosts(
    categories.filter((category) => category.publishedPostCount > 0),
  )
    .slice(0, limit)
    .map((category) => ({
      name: category.name,
      slug: category.slug,
      publishedPostCount: category.publishedPostCount,
    }));
}

/** The /categories grid: every category that has at least one published post. */
export function selectCategoryGridItems(
  categories: PublicCategory[],
): PublicCategory[] {
  return sortByPublishedPosts(
    categories.filter((category) => category.publishedPostCount > 0),
  );
}

/**
 * The chips in render order. An active category outside the capped list is put
 * first, so the reader still sees the filter that is switched on.
 */
export function buildFilterChips(
  categories: PublicCategory[],
  activeSlug: string | null,
): PublicCategoryChip[] {
  const selected = selectFilterCategories(categories);
  const chips = selected.map((category) => ({
    slug: category.slug,
    name: category.name,
    isActive: category.slug === activeSlug,
  }));

  if (activeSlug === null) return chips;
  if (selected.some((category) => category.slug === activeSlug)) return chips;

  const active = findPublicCategory(categories, activeSlug);
  if (active === null) return chips;

  return [
    { slug: active.slug, name: active.name, isActive: true },
    ...chips,
  ];
}
