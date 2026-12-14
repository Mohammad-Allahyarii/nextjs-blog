import Link from "next/link";

import {
  getEditPostPath,
  POSTS_PATH,
} from "@/src/lib/constants/post-routes.constants";
import type { DashboardRejectedPosts } from "@/src/lib/types/dashboard-home.types";

const CARD_CLASS =
  "flex flex-col divide-y divide-border overflow-hidden rounded-card border border-border bg-surface shadow-card";

type RejectedPostsSectionProps = {
  posts: DashboardRejectedPosts;
};

/**
 * A rejected post is the one thing on the home page that needs the author to
 * act, so the reason and the edit link sit next to each other.
 */
export default function RejectedPostsSection({
  posts,
}: RejectedPostsSectionProps) {
  // Without a rejected post there is nothing to pay attention to, so the whole
  // section stays out of the page.
  if (posts.items.length === 0) return null;

  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-headline-sm text-foreground">نیازمند توجه</h2>
        {posts.hasMore ? (
          <Link
            href={POSTS_PATH}
            className="focus-ring rounded-control text-label text-primary hover:underline"
          >
            همه‌ی مقالات
          </Link>
        ) : null}
      </div>

      <ul className={CARD_CLASS}>
        {posts.items.map((post) => (
          <li key={post.id} className="flex flex-col gap-2 p-card">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <Link
                href={getEditPostPath(post.id)}
                className="focus-ring min-w-0 rounded-control text-body-sm font-medium text-foreground break-words hover:text-primary"
              >
                {post.title}
              </Link>
              <Link
                href={getEditPostPath(post.id)}
                aria-label={`ویرایش ${post.title}`}
                className="focus-ring shrink-0 rounded-control text-label text-primary hover:underline"
              >
                ویرایش
              </Link>
            </div>

            {post.rejectionReason ? (
              <p className="text-label text-muted-foreground break-words">
                دلیل رد: {post.rejectionReason}
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
