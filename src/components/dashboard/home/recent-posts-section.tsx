import Link from "next/link";

import PostStatusBadge from "@/src/components/dashboard/posts/post-status-badge";
import Card from "@/src/components/ui/card";
import {
  getEditPostPath,
  POSTS_PATH,
} from "@/src/lib/constants/post-routes.constants";
import type { DashboardPostItem } from "@/src/lib/types/dashboard-home.types";
import { formatDate } from "@/src/lib/utils/format-date";

const VIEW_ALL_CLASS =
  "focus-ring motion-fast inline-flex min-h-control-touch items-center rounded-control text-label-md text-primary hover:text-primary-hover hover:underline lg:min-h-control-sm";

type RecentPostsSectionProps = {
  posts: DashboardPostItem[];
};

/** The user's last five posts, with the status and the way back to the editor. */
export default function RecentPostsSection({ posts }: RecentPostsSectionProps) {
  return (
    <Card
      title="آخرین مقالات من"
      padding="compact"
      actions={
        <Link href={POSTS_PATH} className={VIEW_ALL_CLASS}>
          همه‌ی مقالات
        </Link>
      }
    >
      <ul className="flex flex-col divide-y divide-border">
        {posts.map((post) => (
          <li
            key={post.id}
            className="flex min-w-0 flex-col gap-2 py-3 first:pt-0 last:pb-0"
          >
            <Link
              href={getEditPostPath(post.id)}
              className="focus-ring inline-flex min-h-control-touch min-w-0 items-center rounded-control text-title-md text-foreground break-words hover:text-primary lg:min-h-0"
            >
              {post.title}
            </Link>

            <div className="flex flex-wrap items-center gap-2">
              <PostStatusBadge status={post.status} />
              <time
                dateTime={post.updatedAt.toISOString()}
                className="text-label-md whitespace-nowrap text-subtle-foreground tabular-nums"
              >
                {formatDate(post.updatedAt.toISOString())}
              </time>
              <Link
                href={getEditPostPath(post.id)}
                aria-label={`ویرایش ${post.title}`}
                className="focus-ring ms-auto inline-flex min-h-control-touch shrink-0 items-center rounded-control text-label-md text-primary hover:underline lg:min-h-control-sm"
              >
                ویرایش
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
