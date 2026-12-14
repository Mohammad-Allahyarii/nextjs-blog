import Link from "next/link";

import { getAuthorDisplayName } from "@/src/components/dashboard/comments/author/author-comment-list";
import type { AuthorCommentItem } from "@/src/lib/db/author-comments";

const COMMENTS_PATH = "/dashboard/comments";

const CARD_CLASS =
  "flex flex-col divide-y divide-border overflow-hidden rounded-card border border-border bg-surface shadow-card";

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
    <section className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-headline-sm text-foreground">
          آخرین نظرات روی مقالات من
        </h2>
        <Link
          href={COMMENTS_PATH}
          className="focus-ring rounded-control text-label text-primary hover:underline"
        >
          همه‌ی نظرات
        </Link>
      </div>

      {comments.length === 0 ? (
        <p className="rounded-card border border-dashed border-border bg-surface p-card text-body-sm text-muted-foreground">
          هنوز نظری ثبت نشده است.
        </p>
      ) : (
        <ul className={CARD_CLASS}>
          {comments.map((comment) => (
            <li key={comment.id} className="flex flex-col gap-1 p-card">
              <span className="text-body-sm font-medium text-foreground break-words">
                {getAuthorDisplayName(comment)}
              </span>

              {/* Plain text only: a comment body must never render as HTML. */}
              <p className="line-clamp-2 whitespace-pre-line break-words text-body-sm text-foreground">
                {comment.body}
              </p>

              <Link
                href={`/blog/${comment.post.slug}#comment-${comment.id}`}
                className="focus-ring mt-1 rounded-control text-label text-primary break-words hover:underline"
              >
                {comment.post.title}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
