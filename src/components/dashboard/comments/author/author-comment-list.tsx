import Link from "next/link";

import Avatar from "@/src/components/ui/avatar";
import type { AuthorCommentItem } from "@/src/lib/db/author-comments";
import { formatDate } from "@/src/lib/utils/format-date";

const POST_PREFIX = "نوشته:";

type AuthorCommentListProps = {
  items: AuthorCommentItem[];
};

/**
 * The name a comment shows. Exported because the home page shows the same
 * author on its own shorter list.
 */
export function getAuthorDisplayName(item: AuthorCommentItem): string {
  const name = item.author.name.trim();
  if (name !== "") return name;

  const fullName = [item.author.firstName, item.author.lastName]
    .map((part) => part?.trim() ?? "")
    .filter((part) => part !== "")
    .join(" ");

  return fullName === "" ? "نامشخص" : fullName;
}

export default function AuthorCommentList({ items }: AuthorCommentListProps) {
  return (
    <ul className="flex flex-col divide-y divide-rule-line">
      {items.map((item) => {
        const displayName = getAuthorDisplayName(item);
        const createdAt = item.createdAt.toISOString();

        return (
          <li key={item.id}>
            <article className="flex flex-col gap-3 p-4">
              <div className="flex min-w-0 items-center gap-2.5">
                <Avatar name={displayName} src={item.author.image} size="sm" />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-label-md text-foreground">
                    {displayName}
                  </span>
                  <time
                    dateTime={createdAt}
                    className="text-label-sm text-subtle-foreground tabular-nums"
                  >
                    {formatDate(createdAt)}
                  </time>
                </div>
              </div>

              {/* Plain text only: a comment body must never render as HTML. */}
              <p
                dir="auto"
                className="whitespace-pre-line break-words text-body-md text-foreground"
              >
                {item.body}
              </p>

              <Link
                href={`/blog/${item.post.slug}#comment-${item.id}`}
                title={item.post.title}
                className="focus-ring motion-fast flex min-h-control-touch min-w-0 items-center gap-1.5 rounded-control border border-rule-line bg-surface-notebook px-3 py-2 hover:border-border-strong lg:min-h-0"
              >
                <span className="shrink-0 text-label-sm text-subtle-foreground">
                  {POST_PREFIX}
                </span>
                <span className="min-w-0 truncate text-label-md text-primary">
                  {item.post.title}
                </span>
              </Link>
            </article>
          </li>
        );
      })}
    </ul>
  );
}
