import Link from "next/link";

import PostStatusBadge from "@/src/components/dashboard/posts/post-status-badge";
import {
  getEditPostPath,
  POSTS_PATH,
} from "@/src/lib/constants/post-routes.constants";
import type { DashboardPostItem } from "@/src/lib/types/dashboard-home.types";
import { formatDate } from "@/src/lib/utils/format-date";

const CARD_CLASS =
  "flex flex-col divide-y divide-border overflow-hidden rounded-card border border-border bg-surface shadow-card";

type RecentPostsSectionProps = {
  posts: DashboardPostItem[];
};

/** The user's last five posts, with the status and the way back to the editor. */
export default function RecentPostsSection({ posts }: RecentPostsSectionProps) {
  return (
    <section className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-headline-sm text-foreground">آخرین مقالات من</h2>
        <Link
          href={POSTS_PATH}
          className="focus-ring rounded-control text-label text-primary hover:underline"
        >
          همه‌ی مقالات
        </Link>
      </div>

      <ul className={CARD_CLASS}>
        {posts.map((post) => (
          <li key={post.id} className="flex flex-col gap-2 p-card">
            <Link
              href={getEditPostPath(post.id)}
              className="focus-ring min-w-0 rounded-control text-body-sm font-medium text-foreground break-words hover:text-primary"
            >
              {post.title}
            </Link>

            <div className="flex flex-wrap items-center gap-2">
              <PostStatusBadge status={post.status} />
              <time
                dateTime={post.updatedAt.toISOString()}
                className="text-label whitespace-nowrap text-subtle-foreground"
              >
                {formatDate(post.updatedAt.toISOString())}
              </time>
              <Link
                href={getEditPostPath(post.id)}
                aria-label={`ویرایش ${post.title}`}
                className="focus-ring ms-auto shrink-0 rounded-control text-label text-primary hover:underline"
              >
                ویرایش
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
