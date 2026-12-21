import PostCard from "@/src/components/blog/post-card";
import EmptyState from "@/src/components/ui/empty-state";
import SectionTitle from "@/src/components/ui/section-title";
import { BLOG_PATH } from "@/src/lib/constants/blog-routes.constants";
import type { PublicPostListItem } from "@/src/lib/types/public-post.types";

const SECTION_ID = "latest-posts-heading";

type LatestPostsProps = {
  posts: PublicPostListItem[];
  cloudName: string | undefined;
};

export default function LatestPosts({ posts, cloudName }: LatestPostsProps) {
  return (
    <section
      aria-labelledby={SECTION_ID}
      className="flex flex-col gap-grid"
    >
      <SectionTitle
        title="تازه‌ترین مقاله‌ها"
        id={SECTION_ID}
        viewAllHref={BLOG_PATH}
      />

      {posts.length === 0 ? (
        <EmptyState
          title="هنوز مقاله‌ای منتشر نشده است."
          description="به‌زودی نوشته‌های جدید اینجا قرار می‌گیرند."
        />
      ) : (
        <ul className="grid gap-grid sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <li key={post.id}>
              {/* The section title is the h2, so every card title is an h3. */}
              <PostCard post={post} cloudName={cloudName} headingLevel="h3" />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
