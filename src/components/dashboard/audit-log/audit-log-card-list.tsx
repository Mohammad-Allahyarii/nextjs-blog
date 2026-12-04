import Link from "next/link";

import AuditLogActionBadge from "@/src/components/dashboard/audit-log/audit-log-action-badge";
import AuditLogDetails from "@/src/components/dashboard/audit-log/audit-log-details";
import {
  AUDIT_TARGET_TYPE_LABELS,
  isAuditTargetType,
} from "@/src/lib/constants/audit-log.constants";
import { getAuditTargetHref } from "@/src/lib/db/audit-log";
import type { AuditLogListItem } from "@/src/lib/types/audit-log.types";
import { buildAuditLogHref } from "@/src/lib/utils/audit-log-hrefs";
import { formatDate } from "@/src/lib/utils/format-date";
import { cn } from "@/src/lib/utils/ui.utils";
import type { AuditLogSearchParams } from "@/src/lib/validations/audit-log.schema";

type AuditLogCardListProps = {
  items: AuditLogListItem[];
  params: AuditLogSearchParams;
  className?: string;
};

export default function AuditLogCardList({
  items,
  params,
  className,
}: AuditLogCardListProps) {
  return (
    <ul className={cn("flex flex-col gap-3", className)}>
      {items.map((item) => {
        const targetHref = getAuditTargetHref(item.targetType, item.targetId);
        const knownTargetType = isAuditTargetType(item.targetType)
          ? item.targetType
          : null;
        const targetTypeLabel = knownTargetType
          ? AUDIT_TARGET_TYPE_LABELS[knownTargetType]
          : item.targetType;

        return (
          <li key={item.id}>
            <article className="rounded-card border border-border bg-surface p-card shadow-card">
              <div className="flex items-start justify-between gap-2">
                {item.actor ? (
                  <div className="flex min-w-0 flex-col">
                    <Link
                      href={buildAuditLogHref(params, {
                        actor: item.actor.id,
                      })}
                      className="focus-ring truncate rounded-control text-body-md font-medium text-foreground hover:underline"
                    >
                      {item.actor.name}
                    </Link>
                    <span
                      dir="ltr"
                      className="truncate text-label text-muted-foreground"
                    >
                      {item.actor.email}
                    </span>
                  </div>
                ) : (
                  <p className="text-body-md text-muted-foreground">نامشخص</p>
                )}
                <AuditLogActionBadge action={item.action} />
              </div>

              <div className="mt-3 flex flex-col gap-2 border-t border-border pt-3">
                <p className="text-body-sm text-foreground">
                  {targetTypeLabel}{" "}
                  <span dir="ltr" className="text-label text-muted-foreground">
                    {item.targetId}
                  </span>
                </p>

                {targetHref || knownTargetType ? (
                  <div className="flex flex-wrap items-center gap-3 text-label">
                    {targetHref ? (
                      <Link
                        href={targetHref}
                        className="focus-ring rounded-control text-primary hover:underline"
                      >
                        مشاهده‌ی هدف
                      </Link>
                    ) : null}
                    {knownTargetType ? (
                      <Link
                        href={buildAuditLogHref(params, {
                          targetType: knownTargetType,
                          targetId: item.targetId,
                        })}
                        className="focus-ring rounded-control text-muted-foreground hover:text-foreground"
                      >
                        فیلتر این هدف
                      </Link>
                    ) : null}
                  </div>
                ) : null}

                <AuditLogDetails meta={item.meta} />

                <time
                  dateTime={item.createdAt}
                  title={item.createdAt}
                  className="mt-1 text-label text-subtle-foreground"
                >
                  {formatDate(item.createdAt)}
                </time>
              </div>
            </article>
          </li>
        );
      })}
    </ul>
  );
}
