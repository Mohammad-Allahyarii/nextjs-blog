import Link from "next/link";

import AdminSignupChart from "@/src/components/dashboard/admin/admin-signup-chart";
import AuditLogActionBadge from "@/src/components/dashboard/audit-log/audit-log-action-badge";
import OverviewStatCard, {
  type StatTone,
} from "@/src/components/dashboard/overview/overview-stat-card";
import type { IconName } from "@/src/components/icons/icon";
import Card from "@/src/components/ui/card";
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

const VIEW_ALL_CLASS =
  "focus-ring motion-fast inline-flex min-h-control-touch items-center rounded-control text-label-md text-primary hover:text-primary-hover hover:underline lg:min-h-control-sm";

type StatusPresentation = {
  icon: IconName;
  tone: StatTone;
};

// Status icons use the semantic status tokens, never the primary accent, so
// published and pending are clearly different at a glance.
const POST_STATUS_PRESENTATION: Record<PostStatus, StatusPresentation> = {
  DRAFT: { icon: "edit_note", tone: "neutral" },
  PENDING: { icon: "rule", tone: "warning" },
  PUBLISHED: { icon: "article", tone: "success" },
  REJECTED: { icon: "filter_off", tone: "danger" },
  ARCHIVED: { icon: "library_books", tone: "neutral" },
};

const COMMENT_STATUS_PRESENTATION: Record<CommentStatus, StatusPresentation> = {
  PENDING: { icon: "rule", tone: "warning" },
  APPROVED: { icon: "chat_bubble", tone: "success" },
  REJECTED: { icon: "filter_off", tone: "danger" },
  SPAM: { icon: "close", tone: "neutral" },
};

type QueueAccess = {
  posts: boolean;
  comments: boolean;
};

type AdminOverviewViewProps = {
  overview: AdminOverview;
  queueAccess: QueueAccess;
  className?: string;
};

function RecentActivity({
  items,
}: {
  items: NonNullable<AdminOverview["recentAudit"]>;
}) {
  return (
    <Card
      title="فعالیت‌های اخیر"
      padding="compact"
      actions={
        <Link href={AUDIT_LOG_PATH} className={VIEW_ALL_CLASS}>
          مشاهده‌ی همه
        </Link>
      }
    >
      {items.length === 0 ? (
        <p className="text-body-sm text-muted-foreground">
          فعالیتی ثبت نشده است.
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-border">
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
                className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3 first:pt-0 last:pb-0"
              >
                <time
                  dateTime={item.createdAt}
                  title={item.createdAt}
                  className="text-label-md whitespace-nowrap text-subtle-foreground tabular-nums"
                >
                  {formatDate(item.createdAt)}
                </time>
                <span className="min-w-0 truncate text-body-sm text-foreground">
                  {item.actor ? item.actor.name : "نامشخص"}
                </span>
                <AuditLogActionBadge action={item.action} />
                <span className="ms-auto min-w-0 text-body-sm text-muted-foreground">
                  {targetTypeLabel}{" "}
                  {targetHref ? (
                    <Link
                      href={targetHref}
                      className="focus-ring inline-flex min-h-control-touch items-center rounded-control text-primary hover:underline lg:min-h-0"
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
    </Card>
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
        <Card title="مقاله‌ها" padding="compact">
          <div className="grid grid-cols-2 gap-grid-dashboard md:grid-cols-3">
            {Object.values(PostStatus).map((status) => {
              const canOpenQueue =
                status === PostStatus.PENDING && queueAccess.posts;
              const presentation = POST_STATUS_PRESENTATION[status];

              return (
                <OverviewStatCard
                  key={status}
                  label={POST_STATUS_LABELS[status]}
                  value={posts.byStatus[status]}
                  icon={presentation.icon}
                  tone={presentation.tone}
                  href={canOpenQueue ? POST_QUEUE_HREF : undefined}
                  linkLabel={canOpenQueue ? "رفتن به صف بررسی" : undefined}
                />
              );
            })}
            <OverviewStatCard
              label="منتشرشده در ۳۰ روز گذشته"
              value={posts.publishedLast30Days}
              icon="insights"
            />
          </div>
        </Card>
      ) : null}

      {comments ? (
        <Card title="نظرها" padding="compact">
          <div className="grid grid-cols-2 gap-grid-dashboard md:grid-cols-3">
            {Object.values(CommentStatus).map((status) => {
              const canOpenQueue =
                status === CommentStatus.PENDING && queueAccess.comments;
              const presentation = COMMENT_STATUS_PRESENTATION[status];

              return (
                <OverviewStatCard
                  key={status}
                  label={COMMENT_STATUS_LABELS[status]}
                  value={comments.byStatus[status]}
                  icon={presentation.icon}
                  tone={presentation.tone}
                  href={canOpenQueue ? COMMENT_QUEUE_HREF : undefined}
                  linkLabel={canOpenQueue ? "رفتن به صف بررسی" : undefined}
                />
              );
            })}
            <OverviewStatCard
              label="جدید در ۷ روز گذشته"
              value={comments.last7Days}
              icon="insights"
              className="col-span-2"
            />
          </div>
        </Card>
      ) : null}

      {users ? (
        <div className="flex flex-col gap-3">
          <Card title="کاربران" padding="compact">
            <div className="grid grid-cols-2 gap-grid-dashboard lg:grid-cols-4">
              <OverviewStatCard
                label="همه‌ی کاربران"
                value={users.total}
                icon="group"
              />
              <OverviewStatCard
                label="بن‌شده"
                value={users.banned}
                icon="lock"
                tone="danger"
              />
              <OverviewStatCard
                label="جدید در ۷ روز گذشته"
                value={users.last7Days}
                icon="insights"
              />
              <OverviewStatCard
                label="جدید در ۳۰ روز گذشته"
                value={users.last30Days}
                icon="insights"
              />
            </div>
          </Card>
          <AdminSignupChart points={users.dailySignups} />
        </div>
      ) : null}

      {recentAudit ? <RecentActivity items={recentAudit} /> : null}
    </div>
  );
}
