import Link from "next/link";

import { ButtonLink } from "@/src/components/common/Button";
import PostStatusBadge from "@/src/components/dashboard/posts/post-status-badge";
import FeaturedPostAction from "@/src/components/dashboard/posts/review/featured-post-action";
import Avatar from "@/src/components/ui/avatar";
import Badge from "@/src/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/components/ui/table";
import { PostStatus } from "@/src/generated/prisma/enums";
import { getStaffPostPath } from "@/src/lib/constants/staff-post-routes.constants";
import type { StaffPostListItem } from "@/src/lib/types/post-review.types";
import { formatDate } from "@/src/lib/utils/format-date";
import { cn } from "@/src/lib/utils/ui.utils";

const REVIEW_LABEL = "بررسی";
const FEATURED_LABEL = "ویژه";

type StaffPostsListProps = {
  items: StaffPostListItem[];
  className?: string;
  // Only users with settings:manage see the featured controls.
  canManageFeatured?: boolean;
  featuredPostId?: number | null;
};

/** Title and slug: the same identity block in both layouts. */
function StaffPostIdentity({ item }: { item: StaffPostListItem }) {
  return (
    <div className="flex min-w-0 flex-col">
      <Link
        href={getStaffPostPath(item.id)}
        title={item.title}
        className="line-clamp-2 text-body-sm font-medium text-foreground hover:text-primary"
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

function AuthorCell({ name }: { name: string }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <Avatar name={name} size="sm" />
      <span className="min-w-0 truncate whitespace-nowrap text-body-sm text-foreground">
        {name}
      </span>
    </div>
  );
}

function ReviewLink({ id, className }: { id: number; className?: string }) {
  return (
    <ButtonLink
      href={getStaffPostPath(id)}
      variant="outline"
      size="sm"
      className={className}
    >
      {REVIEW_LABEL}
    </ButtonLink>
  );
}

function StatusBadges({
  item,
  canManageFeatured,
  featuredPostId,
}: {
  item: StaffPostListItem;
  canManageFeatured: boolean;
  featuredPostId: number | null;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <PostStatusBadge status={item.status} />
      {canManageFeatured && item.id === featuredPostId ? (
        <Badge variant="info">{FEATURED_LABEL}</Badge>
      ) : null}
    </div>
  );
}

export default function StaffPostsList({
  items,
  className,
  canManageFeatured = false,
  featuredPostId = null,
}: StaffPostsListProps) {
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="hidden overflow-hidden rounded-card border border-border bg-surface shadow-card md:block">
        <Table caption="فهرست مقاله‌ها" className="table-fixed min-w-4xl">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="whitespace-nowrap">مقاله</TableHead>
              <TableHead className="w-36 whitespace-nowrap">نویسنده</TableHead>
              <TableHead className="w-36 whitespace-nowrap">وضعیت</TableHead>
              <TableHead className="w-36 whitespace-nowrap">
                آخرین به‌روزرسانی
              </TableHead>
              <TableHead className="w-64 whitespace-nowrap text-end">
                عملیات
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id} className="hover:bg-surface-muted/50">
                <TableCell className="py-4">
                  <StaffPostIdentity item={item} />
                </TableCell>
                <TableCell className="py-4">
                  <AuthorCell name={item.authorName} />
                </TableCell>
                <TableCell className="py-4">
                  <StatusBadges
                    item={item}
                    canManageFeatured={canManageFeatured}
                    featuredPostId={featuredPostId}
                  />
                </TableCell>
                <TableCell className="whitespace-nowrap py-4 text-body-sm text-muted-foreground">
                  {formatDate(item.updatedAt.toISOString())}
                </TableCell>
                <TableCell className="py-4">
                  <div className="flex flex-nowrap items-center justify-end gap-2 whitespace-nowrap">
                    <ReviewLink id={item.id} />
                    {canManageFeatured &&
                    item.status === PostStatus.PUBLISHED ? (
                      <FeaturedPostAction
                        postId={item.id}
                        featured={item.id === featuredPostId}
                      />
                    ) : null}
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

              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3">
                <StatusBadges
                  item={item}
                  canManageFeatured={canManageFeatured}
                  featuredPostId={featuredPostId}
                />
                <span className="text-label text-muted-foreground">
                  {formatDate(item.updatedAt.toISOString())}
                </span>
              </div>

              <div className="mt-3">
                <AuthorCell name={item.authorName} />
              </div>

              <div className="mt-3 flex items-center gap-2">
                <ReviewLink id={item.id} className="flex-1" />
                {canManageFeatured && item.status === PostStatus.PUBLISHED ? (
                  <FeaturedPostAction
                    postId={item.id}
                    featured={item.id === featuredPostId}
                    className="flex-1"
                  />
                ) : null}
              </div>
            </article>
          </li>
        ))}
      </ul>
    </div>
  );
}
