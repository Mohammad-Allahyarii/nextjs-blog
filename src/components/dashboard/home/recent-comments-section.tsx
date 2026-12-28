import Link from "next/link";

import { getAuthorDisplayName } from "@/src/components/dashboard/comments/author/author-comment-list";
import Card from "@/src/components/ui/card";
import type { AuthorCommentItem } from "@/src/lib/db/author-comments";

const COMMENTS_PATH = "/dashboard/comments";

const VIEW_ALL_CLASS =
  "focus-ring motion-fast inline-flex min-h-control-touch items-center rounded-control text-label-md text-primary hover:text-primary-hover hover:underline lg:min-h-control-sm";

type RecentCommentsSectionProps = {
  comments: AuthorCommentItem[];
};

/**
 * The newest comments other readers left on this user's published posts. The
 * rows come from the same query as /dashboard/comments, so a comment that is
 * hidden there is hidden here.
 */
export default function RecentCommentsSection({
  comments,
}: RecentCommentsSectionProps) {
  return (
    <Card
      title="آخرین نظرات روی مقالات من"
      padding="compact"
      actions={
        <Link href={COMMENTS_PATH} className={VIEW_ALL_CLASS}>
          همه‌ی نظرات
        </Link>
      }
    >
      {comments.length === 0 ? (
        <p className="rounded-control border border-dashed border-border bg-surface-notebook p-4 text-body-sm text-muted-foreground">
          هنوز نظری ثبت نشده است.
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {comments.map((comment) => (
            <li
              key={comment.id}
              className="flex min-w-0 flex-col gap-1 py-3 first:pt-0 last:pb-0"
            >
              <span className="text-body-sm font-medium text-foreground break-words">
                {getAuthorDisplayName(comment)}
              </span>

              {/* Plain text only: a comment body must never render as HTML. */}
              <p className="line-clamp-2 whitespace-pre-line break-words text-body-sm text-foreground">
                {comment.body}
              </p>

              <Link
                href={`/blog/${comment.post.slug}#comment-${comment.id}`}
                className="focus-ring mt-1 inline-flex min-h-control-touch items-center rounded-control text-label-md text-primary break-words hover:underline lg:min-h-control-sm"
              >
                {comment.post.title}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
