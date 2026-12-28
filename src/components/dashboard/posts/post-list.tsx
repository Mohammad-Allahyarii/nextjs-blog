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
    <div className="flex min-w-0 flex-col gap-0.5">
      <Link
        href={getEditPostPath(item.id)}
        className="focus-ring motion-fast inline-flex min-h-control-touch max-w-full items-center rounded-control text-label-md text-foreground hover:text-primary lg:min-h-0"
      >
        <span className="truncate">{item.title}</span>
      </Link>
      <span
        dir="ltr"
        className="truncate text-start text-label-sm text-subtle-foreground"
      >
        {item.slug}
      </span>
      {item.status === PostStatus.REJECTED && item.rejectionReason ? (
        <span className="break-words text-label-sm text-danger">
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
    <div className={cn("flex flex-col", className)}>
      <div className="hidden md:block">
        <Table caption="فهرست مقاله‌های من">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-2/5">مقاله</TableHead>
              <TableHead>وضعیت</TableHead>
              <TableHead>آخرین به‌روزرسانی</TableHead>
              <TableHead className="text-end">عملیات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id}>
                <TableCell>
                  <div className="flex min-w-0 items-center gap-3">
                    <PostCoverThumb
                      coverImage={item.coverImage}
                      cloudName={cloudName}
                      className="h-10 w-14"
                    />
                    <PostIdentity item={item} />
                  </div>
                </TableCell>
                <TableCell>
                  <PostStatusBadge status={item.status} />
                </TableCell>
                <TableCell>
                  <time
                    dateTime={item.updatedAt.toISOString()}
                    className="whitespace-nowrap text-body-sm text-muted-foreground tabular-nums"
                  >
                    {formatDate(item.updatedAt.toISOString())}
                  </time>
                </TableCell>
                <TableCell className="text-end">
                  <div className="flex justify-end">{renderActions(item)}</div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ul className="flex flex-col gap-3 p-3.5 md:hidden">
        {items.map((item) => (
          <li key={item.id}>
            <article className="flex flex-col gap-3 rounded-control border border-border bg-surface-notebook p-3.5">
              <div className="flex min-w-0 items-start gap-3">
                <PostCoverThumb
                  coverImage={item.coverImage}
                  cloudName={cloudName}
                  className="h-12 w-16"
                />
                <PostIdentity item={item} />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rule-line pt-2.5">
                <PostStatusBadge status={item.status} />
                <time
                  dateTime={item.updatedAt.toISOString()}
                  className="text-label-sm text-subtle-foreground tabular-nums"
                >
                  {formatDate(item.updatedAt.toISOString())}
                </time>
              </div>

              <div className="flex justify-end">{renderActions(item)}</div>
            </article>
          </li>
        ))}
      </ul>
    </div>
  );
}
