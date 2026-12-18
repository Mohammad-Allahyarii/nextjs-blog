import Link from "next/link";

import AdminSignupChart from "@/src/components/dashboard/admin/admin-signup-chart";
import AuditLogActionBadge from "@/src/components/dashboard/audit-log/audit-log-action-badge";
import EmptyState from "@/src/components/ui/empty-state";
import { CommentStatus, PostStatus } from "@/src/generated/prisma/enums";
import {
  AUDIT_LOG_PATH,
  AUDIT_TARGET_TYPE_LABELS,
  isAuditTargetType,
} from "@/src/lib/constants/audit-log.constants";
import { COMMENT_STATUS_LABELS } from "@/src/lib/constants/comment-status.constants";
import { POST_STATUS_LABELS } from "@/src/lib/constants/post-status.constants";
import { getAuditTargetHref } from "@/src/lib/db/audit-log";
import type { AdminOverview } from "@/src/lib/types/admin-overview.types";
import { formatDate } from "@/src/lib/utils/format-date";
import { cn } from "@/src/lib/utils/ui.utils";

// Both queues exist and both accept the `status` filter, which the pages read
// through their own search schemas.
const POST_QUEUE_HREF = "/dashboard/admin/posts?status=PENDING";
const COMMENT_QUEUE_HREF = "/dashboard/admin/comments?status=PENDING";

const countFormatter = new Intl.NumberFormat("fa-IR");

const CARD_CLASS =
  "rounded-card border border-border bg-surface p-3 sm:p-card shadow-card";

type QueueAccess = {
  posts: boolean;
  comments: boolean;
};

type AdminOverviewViewProps = {
  overview: AdminOverview;
  queueAccess: QueueAccess;
  className?: string;
};

type StatCardProps = {
  label: string;
  value: number;
  href?: string;
  linkLabel?: string;
  className?: string;
};

function StatCard({
  label,
  value,
  href,
  linkLabel,
  className,
}: StatCardProps) {
  const body = (
    <>
      <p className="text-label text-muted-foreground min-w-0">{label}</p>
      <p className="mt-1 text-headline-lg text-foreground">
        {countFormatter.format(value)}
      </p>
      {linkLabel ? (
        <span className="mt-2 block text-label text-primary group-hover:underline">
          {linkLabel}
        </span>
      ) : null}
    </>
  );

  if (!href) {
    return <div className={cn(CARD_CLASS, className)}>{body}</div>;
  }

  return (
    <Link
      href={href}
      className={cn(
        "focus-ring group hover:border-border-strong motion-fast",
        CARD_CLASS,
        className,
      )}
    >
      {body}
    </Link>
  );
}

function RecentActivity({
  items,
}: {
  items: NonNullable<AdminOverview["recentAudit"]>;
}) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-headline-sm text-foreground">
          فعالیت‌های اخیر
        </h2>
        <Link
          href={AUDIT_LOG_PATH}
          className="focus-ring rounded-control text-label text-primary hover:underline"
        >
          مشاهده‌ی همه
        </Link>
      </div>

      {items.length === 0 ? (
        <p className="text-body-sm text-muted-foreground">
          فعالیتی ثبت نشده است.
        </p>
      ) : (
        <ul
          className={cn(
            "flex flex-col divide-y divide-border overflow-hidden",
            CARD_CLASS,
          )}
        >
          {items.map((item) => {
            const targetHref = getAuditTargetHref(
              item.targetType,
              item.targetId,
            );
            const knownTargetType = isAuditTargetType(item.targetType)
              ? item.targetType
              : null;
            const targetTypeLabel = knownTargetType
              ? AUDIT_TARGET_TYPE_LABELS[knownTargetType]
              : item.targetType;

            return (
              <li
                key={item.id}
                className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3"
              >
                <time
                  dateTime={item.createdAt}
                  title={item.createdAt}
                  className="text-label whitespace-nowrap text-subtle-foreground"
                >
                  {formatDate(item.createdAt)}
                </time>
                <span className="min-w-0 truncate text-body-sm text-foreground">
                  {item.actor ? item.actor.name : "نامشخص"}
                </span>
                <AuditLogActionBadge action={item.action} />
                <span className="ms-auto text-body-sm text-muted-foreground">
                  {targetTypeLabel}{" "}
                  {targetHref ? (
                    <Link
                      href={targetHref}
                      className="focus-ring rounded-control text-primary hover:underline"
                    >
                      {item.targetId}
                    </Link>
                  ) : (
                    <span dir="ltr">{item.targetId}</span>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default function AdminOverviewView({
  overview,
  queueAccess,
  className,
}: AdminOverviewViewProps) {
  const { posts, comments, users, recentAudit } = overview;

  // Nothing to show at all: a short note, and no link to a hidden block.
  if (!posts && !comments && !users && !recentAudit) {
    return (
      <EmptyState
        title="آماری برای نمایش نیست"
        description="هنوز داده‌ای برای این صفحه ثبت نشده است."
        className={className}
      />
    );
  }

  return (
    <div className={cn("flex flex-col gap-section-dashboard", className)}>
      {posts ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-headline-sm text-foreground">مقاله‌ها</h2>
          <div className="grid gap-3 sm:gap-grid grid-cols-2 xl:grid-cols-3">
            {Object.values(PostStatus).map((status) => (
              <StatCard
                key={status}
                label={POST_STATUS_LABELS[status]}
                value={posts.byStatus[status]}
                href={
                  status === PostStatus.PENDING && queueAccess.posts
                    ? POST_QUEUE_HREF
                    : undefined
                }
                linkLabel={
                  status === PostStatus.PENDING && queueAccess.posts
                    ? "رفتن به صف بررسی"
                    : undefined
                }
              />
            ))}
            <StatCard
              label="منتشرشده در ۳۰ روز گذشته"
              value={posts.publishedLast30Days}
              className="col-span-2 xl:col-span-1"
            />
          </div>
        </section>
      ) : null}

      {comments ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-headline-sm text-foreground">نظرها</h2>
          <div className="grid gap-3 sm:gap-grid grid-cols-2 xl:grid-cols-3">
            {Object.values(CommentStatus).map((status) => (
              <StatCard
                key={status}
                label={COMMENT_STATUS_LABELS[status]}
                value={comments.byStatus[status]}
                href={
                  status === CommentStatus.PENDING && queueAccess.comments
                    ? COMMENT_QUEUE_HREF
                    : undefined
                }
                linkLabel={
                  status === CommentStatus.PENDING && queueAccess.comments
                    ? "رفتن به صف بررسی"
                    : undefined
                }
              />
            ))}
            <StatCard
              label="جدید در ۷ روز گذشته"
              value={comments.last7Days}
              className="col-span-2 xl:col-span-1"
            />
          </div>
        </section>
      ) : null}

      {users ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-headline-sm text-foreground">کاربران</h2>
          <div className="grid gap-3 sm:gap-grid grid-cols-2 xl:grid-cols-4">
            <StatCard label="همه‌ی کاربران" value={users.total} />
            <StatCard label="بن‌شده" value={users.banned} />
            <StatCard label="جدید در ۷ روز گذشته" value={users.last7Days} />
            <StatCard label="جدید در ۳۰ روز گذشته" value={users.last30Days} />
          </div>
          <AdminSignupChart points={users.dailySignups} />
        </section>
      ) : null}

      {recentAudit ? <RecentActivity items={recentAudit} /> : null}
    </div>
  );
}
