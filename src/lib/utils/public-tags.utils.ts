import type { PublicTag } from "@/src/lib/types/public-tag.types";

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
