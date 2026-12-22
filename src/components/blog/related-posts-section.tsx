import RelatedPosts from "@/src/components/blog/related-posts";
import { getCachedRelatedPosts } from "@/src/lib/cache/public-posts.cache";

type RelatedPostsSectionProps = {
  postId: number;
  categorySlug: string | null;
  tagIds: readonly number[];
  cloudName?: string | undefined;
};

/**
 * Server wrapper of the related section. The page puts it in its own Suspense
 * boundary, so the article body renders before this query finishes.
 */
export default async function RelatedPostsSection({
  postId,
  categorySlug,
  tagIds,
  cloudName,
}: RelatedPostsSectionProps) {
  const posts = await getCachedRelatedPosts(postId, categorySlug, tagIds);

  return <RelatedPosts posts={posts} cloudName={cloudName} />;
}
