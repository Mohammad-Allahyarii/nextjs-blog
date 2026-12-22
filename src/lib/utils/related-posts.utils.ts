import type { PublicPostListItem } from "@/src/lib/types/public-post.types";

export type RelatedPostCandidate = {
  post: PublicPostListItem;
  tagIds: readonly number[];
};

type RankRelatedPostsInput = {
  currentPostId: number;
  currentCategorySlug: string | null;
  currentTagIds: readonly number[];
  limit: number;
  sameCategory: readonly RelatedPostCandidate[];
  sharedTag: readonly RelatedPostCandidate[];
  newest: readonly RelatedPostCandidate[];
};

function countSharedTags(
  tagIds: readonly number[],
  currentTagIds: ReadonlySet<number>,
): number {
  const matched = new Set<number>();

  for (const id of tagIds) {
    if (currentTagIds.has(id)) matched.add(id);
  }

  return matched.size;
}

// More shared tags first, then newer posts, then higher id so the order never
// depends on the order the rows arrive in.
function compareCandidates(currentTagIds: ReadonlySet<number>) {
  return (a: RelatedPostCandidate, b: RelatedPostCandidate): number => {
    const shared =
      countSharedTags(b.tagIds, currentTagIds) -
      countSharedTags(a.tagIds, currentTagIds);
    if (shared !== 0) return shared;

    const dateDiff =
      b.post.publishedAt.getTime() - a.post.publishedAt.getTime();
    if (dateDiff !== 0) return dateDiff;

    return b.post.id - a.post.id;
  };
}

/**
 * Fills the related slots in three steps: the same category, then other
 * categories sharing at least one tag, then the newest published posts. The
 * current post is never returned and no post is returned twice.
 */
export function rankRelatedPosts({
  currentPostId,
  currentCategorySlug,
  currentTagIds,
  limit,
  sameCategory,
  sharedTag,
  newest,
}: RankRelatedPostsInput): PublicPostListItem[] {
  if (limit <= 0) return [];

  const knownTags = new Set(currentTagIds);
  const picked = new Map<number, PublicPostListItem>();
  const compare = compareCandidates(knownTags);

  const fillFrom = (
    candidates: readonly RelatedPostCandidate[],
    accepts: (candidate: RelatedPostCandidate) => boolean,
  ): void => {
    const ranked = candidates.filter(accepts).sort(compare);

    for (const candidate of ranked) {
      if (picked.size >= limit) return;
      if (candidate.post.id === currentPostId) continue;
      if (picked.has(candidate.post.id)) continue;
      picked.set(candidate.post.id, candidate.post);
    }
  };

  // Step 1: the same category. An empty list means the post has no category.
  fillFrom(sameCategory, () => true);

  // Step 2: other categories that share at least one tag.
  fillFrom(
    sharedTag,
    (candidate) =>
      (currentCategorySlug === null ||
        candidate.post.categorySlug !== currentCategorySlug) &&
      countSharedTags(candidate.tagIds, knownTags) > 0,
  );

  // Step 3: the newest published posts, whatever their category or tags.
  fillFrom(newest, () => true);

  return [...picked.values()];
}
