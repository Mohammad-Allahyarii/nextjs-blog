import Link from "next/link";

import PostStatusBadge from "@/src/components/dashboard/posts/post-status-badge";
import { ButtonLink } from "@/src/components/common/Button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/components/ui/table";
import { getStaffPostPath } from "@/src/lib/constants/staff-post-routes.constants";
import type { StaffPostListItem } from "@/src/lib/types/post-review.types";
import { formatDate } from "@/src/lib/utils/format-date";
import { cn } from "@/src/lib/utils/ui.utils";

const REVIEW_LABEL = "بررسی";

type StaffPostsListProps = {
  items: StaffPostListItem[];
  className?: string;
};

/** Title and slug: the same identity block in both layouts. */
function StaffPostIdentity({ item }: { item: StaffPostListItem }) {
  return (
    <div className="flex min-w-0 flex-col">
      <Link
        href={getStaffPostPath(item.id)}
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
    </div>
  );
}

function ReviewLink({ id }: { id: number }) {
  return (
    <ButtonLink href={getStaffPostPath(id)} variant="link">
      {REVIEW_LABEL}
    </ButtonLink>
  );
}

export default function StaffPostsList({
  items,
  className,
}: StaffPostsListProps) {
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="hidden overflow-hidden rounded-card border border-border bg-surface shadow-card md:block">
        <Table caption="فهرست مقاله‌ها">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-[40%]">مقاله</TableHead>
              <TableHead>نویسنده</TableHead>
              <TableHead>وضعیت</TableHead>
              <TableHead>آخرین به‌روزرسانی</TableHead>
              <TableHead className="text-end">عملیات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id}>
                <TableCell>
                  <StaffPostIdentity item={item} />
                </TableCell>
                <TableCell className="text-body-sm text-foreground">
                  {item.authorName}
                </TableCell>
                <TableCell>
                  <PostStatusBadge status={item.status} />
                </TableCell>
                <TableCell className="whitespace-nowrap text-body-sm text-muted-foreground">
                  {formatDate(item.updatedAt.toISOString())}
                </TableCell>
                <TableCell className="text-end">
                  <div className="flex justify-end">
                    <ReviewLink id={item.id} />
                  </div>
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
              <StaffPostIdentity item={item} />

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                <PostStatusBadge status={item.status} />
                <span className="text-label text-subtle-foreground">
                  {formatDate(item.updatedAt.toISOString())}
                </span>
              </div>

              <div className="mt-2 flex items-center justify-between gap-2">
                <p className="truncate text-body-sm text-muted-foreground">
                  {item.authorName}
                </p>
                <ReviewLink id={item.id} />
              </div>
            </article>
          </li>
        ))}
      </ul>
    </div>
  );
}
