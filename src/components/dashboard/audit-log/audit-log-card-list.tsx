import AuditLogActionBadge from "@/src/components/dashboard/audit-log/audit-log-action-badge";
import AuditLogDetails from "@/src/components/dashboard/audit-log/audit-log-details";
import AuditLogTarget from "@/src/components/dashboard/audit-log/audit-log-target";
import Avatar from "@/src/components/ui/avatar";
import type { AuditLogListItem } from "@/src/lib/types/audit-log.types";
import { getRoleLabel } from "@/src/lib/types/user.types";
import { cn } from "@/src/lib/utils/ui.utils";
import { formatDateTime } from "@/src/lib/utils/format-date";

type AuditLogCardListProps = {
  items: AuditLogListItem[];
  className?: string;
};

/** Stacked rows inside the list card for small screens. */
export default function AuditLogCardList({
  items,
  className,
}: AuditLogCardListProps) {
  return (
    <ul className={cn("flex flex-col divide-y divide-rule-line", className)}>
      {items.map((item) => {
        const actorName = item.actor?.name ?? "ناشناس";
        const actorRole = getRoleLabel(item.actor?.role);

        return (
          <li key={item.id}>
            <article className="flex min-w-0 flex-col gap-3 bg-surface p-4">
              {/* Header: avatar + name + role | action chip */}
              <div className="flex min-w-0 items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <Avatar
                    name={actorName}
                    src={item.actor?.image ?? null}
                    size="sm"
                    className="size-9"
                  />
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate text-label-md text-foreground">
                      {actorName}
                    </span>
                    {actorRole ? (
                      <span className="truncate text-label-sm text-subtle-foreground">
                        {actorRole}
                      </span>
                    ) : null}
                  </div>
                </div>
                <AuditLogActionBadge
                  action={item.action}
                  withIcon
                  className="shrink-0"
                />
              </div>

              {/* Target name, linked when reachable */}
              <AuditLogTarget
                targetName={item.targetName}
                targetHref={item.targetHref}
                className="break-words text-body-sm leading-relaxed text-foreground"
              />

              {/* Details */}
              <AuditLogDetails meta={item.meta} action={item.action} />

              {/* Footer: time */}
              <div className="flex items-center justify-between gap-2 border-t border-rule-line pt-2.5 text-label-sm text-muted-foreground tabular-nums">
                <time
                  dateTime={item.createdAt}
                  title={item.createdAt}
                  className="whitespace-nowrap"
                >
                  {formatDateTime(item.createdAt)}
                </time>
              </div>
            </article>
          </li>
        );
      })}
    </ul>
  );
}
