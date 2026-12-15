import type { PublicTag } from "@/src/lib/types/public-tag.types";
import type { SearchTagSuggestion } from "@/src/lib/types/search.types";

export type ResolvedPublicTag = {
  tag: PublicTag;
  /** Set when the key is an old key, so the page can move to the current one. */
  redirectKey: string | null;
};

/**
 * Finds the tag of a filter key. A current key resolves as is, an alias key
 * resolves with the current key to redirect to, and any other key resolves to
 * null so the page can answer with not-found.
 */
export function resolvePublicTag(
  tags: readonly PublicTag[],
  key: string,
): ResolvedPublicTag | null {
  const current = tags.find((tag) => tag.slug === key);
  if (current !== undefined) {
    return { tag: current, redirectKey: null };
  }

  const owner = tags.find((tag) => tag.aliasKeys.includes(key));
  if (owner === undefined) {
    return null;
  }

  return { tag: owner, redirectKey: owner.slug };
}

// Persian-aware compare: a plain code-unit sort puts the alphabet in the wrong
// order, and equal counts must fall back to the name.
function compareTags(a: PublicTag, b: PublicTag): number {
  if (a.publishedPostCount !== b.publishedPostCount) {
    return b.publishedPostCount - a.publishedPostCount;
  }

  return a.name.localeCompare(b.name, "fa");
}

/**
 * The suggested tags of the search dialog and the empty search page: flagged,
 * not empty, most used first, capped. A copy is sorted, so the cached array
 * never changes order under its readers.
 */
export function selectSuggestedTags(
  tags: readonly PublicTag[],
  limit: number,
): SearchTagSuggestion[] {
  return tags
    .filter((tag) => tag.isSuggested && tag.publishedPostCount > 0)
    .sort(compareTags)
    .slice(0, limit)
    .map((tag) => ({ name: tag.name, slug: tag.slug }));
}
