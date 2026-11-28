import Link from "next/link";

import PostCoverThumb from "@/src/components/dashboard/posts/post-cover-thumb";
import PostRowActions from "@/src/components/dashboard/posts/post-row-actions";
import PostStatusBadge from "@/src/components/dashboard/posts/post-status-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/components/ui/table";
import { PostStatus } from "@/src/generated/prisma/enums";
import { getEditPostPath } from "@/src/lib/constants/post-routes.constants";
import type { PostListItem } from "@/src/lib/types/post.types";
import { formatDate } from "@/src/lib/utils/format-date";
import { cn } from "@/src/lib/utils/ui.utils";

type PostListProps = {
  items: PostListItem[];
  cloudName: string | undefined;
  className?: string;
};

/** Title, slug and the rejection reason: the same identity block in both layouts. */
function PostIdentity({ item }: { item: PostListItem }) {
  return (
    <div className="flex min-w-0 flex-col">
      <Link
        href={getEditPostPath(item.id)}
        className="truncate text-body-sm font-medium text-foreground hover:text-primary"
      >
        {item.title}
      </Link>
      <span
        dir="ltr"
        className="truncate text-start text-label text-muted-foreground"
      >
        {item.slug}
      </span>
      {item.status === PostStatus.REJECTED && item.rejectionReason ? (
        <span className="text-label text-muted-foreground">
          دلیل رد: {item.rejectionReason}
        </span>
      ) : null}
    </div>
  );
}

export default function PostList({
  items,
  cloudName,
  className,
}: PostListProps) {
  const renderActions = (item: PostListItem) => (
    <PostRowActions id={item.id} title={item.title} />
  );

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="hidden overflow-hidden rounded-card border border-border bg-surface shadow-card md:block">
        <Table caption="فهرست مقاله‌های من">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-[40%]">مقاله</TableHead>
              <TableHead>وضعیت</TableHead>
              <TableHead>آخرین به‌روزرسانی</TableHead>
              <TableHead className="text-end">عملیات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <PostCoverThumb
                      coverImage={item.coverImage}
                      cloudName={cloudName}
                    />
                    <PostIdentity item={item} />
                  </div>
                </TableCell>
                <TableCell>
                  <PostStatusBadge status={item.status} />
                </TableCell>
                <TableCell className="whitespace-nowrap text-body-sm text-muted-foreground">
                  {formatDate(item.updatedAt.toISOString())}
                </TableCell>
                <TableCell className="text-end">
                  <div className="flex justify-end">{renderActions(item)}</div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ul className="flex flex-col gap-3 md:hidden">
        {items.map((item) => (
          <li key={item.id}>
            <article className="rounded-card border border-border bg-surface p-card shadow-card">
              <div className="flex items-start gap-3">
                <PostCoverThumb
                  coverImage={item.coverImage}
                  cloudName={cloudName}
                />
                <PostIdentity item={item} />
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                <PostStatusBadge status={item.status} />
                <span className="text-label text-subtle-foreground">
                  {formatDate(item.updatedAt.toISOString())}
                </span>
              </div>

              <div className="mt-2 flex justify-end">{renderActions(item)}</div>
            </article>
          </li>
        ))}
      </ul>
    </div>
  );
}
