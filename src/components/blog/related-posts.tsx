import PostCard from "@/src/components/blog/post-card";
import PostCardSkeleton from "@/src/components/blog/post-card-skeleton";
import SectionTitle from "@/src/components/ui/section-title";
import { BLOG_PATH } from "@/src/lib/constants/blog-routes.constants";
import { RELATED_POSTS_LIMIT } from "@/src/lib/constants/public-post.constants";
import type { PublicPostListItem } from "@/src/lib/types/public-post.types";

export { RELATED_POSTS_LIMIT };
export const RELATED_POSTS_HEADING_ID = "related-posts-heading";

const PLACEHOLDER_KEYS = [0, 1, 2];

type RelatedPostsProps = {
  /**
   * Related posts of the current article. While it stays undefined the section
   * renders card skeletons, so connecting the query only needs this prop. An
   * empty list hides the whole section.
   */
  posts?: readonly PublicPostListItem[];
  /** Cloud name the real cards need for their covers. */
  cloudName?: string | undefined;
};

/**
 * "Related posts" section under the article. It is ready for the future related
 * query: pass `posts` and `cloudName`, and the skeletons become real cards.
 */
export default function RelatedPosts({ posts, cloudName }: RelatedPostsProps) {
  if (posts !== undefined && posts.length === 0) return null;

  const shown = posts?.slice(0, RELATED_POSTS_LIMIT);
  const loading = shown === undefined;

  return (
    <section
      aria-labelledby={RELATED_POSTS_HEADING_ID}
      aria-busy={loading || undefined}
      className="flex flex-col gap-grid border-t border-border pt-6"
    >
      <SectionTitle
        id={RELATED_POSTS_HEADING_ID}
        title="نوشته‌های مرتبط"
        viewAllHref={BLOG_PATH}
        viewAllLabel="همه‌ی مقاله‌ها"
      />

      {loading ? (
        <>
          <p className="sr-only">در حال بارگذاری نوشته‌های مرتبط</p>
          <div aria-hidden="true" className="grid gap-grid md:grid-cols-3">
            {PLACEHOLDER_KEYS.map((key) => (
              <PostCardSkeleton key={key} />
            ))}
          </div>
        </>
      ) : (
        <ul className="grid gap-grid md:grid-cols-3">
          {shown.map((post) => (
            <li key={post.id}>
              {/* The section title is the h2, so every card title is an h3. */}
              <PostCard
                post={post}
                cloudName={cloudName}
                headingLevel="h3"
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
