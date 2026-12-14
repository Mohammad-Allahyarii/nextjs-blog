import Link from "next/link";

import { formatDate } from "@/src/lib/utils/format-date";
import { cn } from "@/src/lib/utils/ui.utils";
import type { AuthorCommentItem } from "@/src/lib/db/author-comments";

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
    <ul className={cn("flex flex-col gap-3")}>
      {items.map((item) => (
        <li key={item.id}>
          <article className="rounded-card border border-border bg-surface p-card shadow-card">
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-body-sm font-medium text-foreground">
                  {getAuthorDisplayName(item)}
                </span>
                <span className="text-label text-muted-foreground">
                  {formatDate(item.createdAt.toISOString())}
                </span>
              </div>

              <Link
                href={`/blog/${item.post.slug}#comment-${item.id}`}
                className="text-body-sm font-medium text-foreground hover:text-primary"
              >
                {item.post.title}
              </Link>

              {/* Plain text only: a comment body must never render as HTML. */}
              <p className="line-clamp-3 whitespace-pre-line break-words text-body-sm text-foreground">
                {item.body}
              </p>
            </div>
          </article>
        </li>
      ))}
    </ul>
  );
}
