import Link from "next/link";

import Card from "@/src/components/ui/card";
import Badge from "@/src/components/ui/badge";
import {
  getEditPostPath,
  POSTS_PATH,
} from "@/src/lib/constants/post-routes.constants";
import { POST_STATUS_LABELS } from "@/src/lib/constants/post-status.constants";
import type { DashboardRejectedPosts } from "@/src/lib/types/dashboard-home.types";

const VIEW_ALL_CLASS =
  "focus-ring motion-fast inline-flex min-h-control-touch items-center rounded-control text-label-md text-primary hover:text-primary-hover hover:underline lg:min-h-control-sm";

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
    <Card
      title="نیازمند توجه"
      padding="compact"
      actions={
        posts.hasMore ? (
          <Link href={POSTS_PATH} className={VIEW_ALL_CLASS}>
            همه‌ی مقالات
          </Link>
        ) : undefined
      }
    >
      <ul className="flex flex-col divide-y divide-border">
        {posts.items.map((post) => (
          <li
            key={post.id}
            className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <Link
                  href={getEditPostPath(post.id)}
                  className="focus-ring inline-flex min-h-control-touch min-w-0 items-center rounded-control text-title-md text-foreground break-words hover:text-primary lg:min-h-0"
                >
                  {post.title}
                </Link>
                {post.rejectionReason ? (
                  <p className="text-label-md text-muted-foreground break-words">
                    دلیل رد: {post.rejectionReason}
                  </p>
                ) : null}
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <Badge variant="danger">
                  {POST_STATUS_LABELS.REJECTED}
                </Badge>
                <Link
                  href={getEditPostPath(post.id)}
                  aria-label={`ویرایش ${post.title}`}
                  className="focus-ring inline-flex min-h-control-touch items-center rounded-control text-label-md text-primary hover:underline lg:min-h-control-sm"
                >
                  ویرایش
                </Link>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
