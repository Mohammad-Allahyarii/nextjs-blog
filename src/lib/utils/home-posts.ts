import type { PublicPostListItem } from "@/src/lib/types/public-post.types";

export type HomePostSelection = {
  featured: PublicPostListItem | null;
  latestPosts: PublicPostListItem[];
};

type PickHomePostsInput = {
  // The admin-picked featured post, or null when none is selected (or it is
  // not published).
  selected: PublicPostListItem | null;
  // The newest published posts, newest first.
  items: readonly PublicPostListItem[];
  latestCount: number;
};

/**
 * Picks the featured post and the latest grid of the home page.
 *
 * A selected post takes the featured card. Without one, the first of the
 * latest posts is featured. The latest list never repeats the featured post
 * and still fills up to `latestCount` items.
 */
export function pickHomePosts({
  selected,
  items,
  latestCount,
}: PickHomePostsInput): HomePostSelection {
  const featured = selected ?? items[0] ?? null;
  const latestPosts = items
    .filter((post) => post.id !== featured?.id)
    .slice(0, latestCount);

  return { featured, latestPosts };
}
