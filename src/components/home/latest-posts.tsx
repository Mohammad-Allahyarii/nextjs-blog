import Link from "next/link";

import PostCard from "@/src/components/blog/post-card";
import ChevronIcon from "@/src/components/icons/chevron-icon";
import EmptyState from "@/src/components/ui/empty-state";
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
      className="flex flex-col gap-8"
    >
      <div className="flex items-baseline justify-between gap-4">
        <h2 id={SECTION_ID} className="text-headline-md text-foreground">
          تازه‌ترین یادداشت‌ها
        </h2>

        <Link
          href={BLOG_PATH}
          className="focus-ring motion-fast inline-flex items-center gap-1.5 rounded-control text-body-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <span>مشاهده‌ی همه</span>
          <ChevronIcon direction="start" className="size-5" />
        </Link>
      </div>

      {posts.length === 0 ? (
        <EmptyState
          title="هنوز مقاله‌ای منتشر نشده است."
          description="به‌زودی نوشته‌های جدید اینجا قرار می‌گیرند."
        />
      ) : (
        <ul className="grid gap-grid sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <li key={post.id}>
              <PostCard post={post} cloudName={cloudName} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
