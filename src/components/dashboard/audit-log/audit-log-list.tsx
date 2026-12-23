import AuditLogCardList from "@/src/components/dashboard/audit-log/audit-log-card-list";
import AuditLogTable from "@/src/components/dashboard/audit-log/audit-log-table";
import type { AuditLogListItem } from "@/src/lib/types/audit-log.types";
import { cn } from "@/src/lib/utils/ui.utils";
import type { AuditLogSearchParams } from "@/src/lib/validations/audit-log.schema";

type AuditLogListProps = {
  items: AuditLogListItem[];
  params: AuditLogSearchParams;
  className?: string;
};

/** Renders the audit table on desktop and the stacked list on small screens. */
export default function AuditLogList({
  items,
  params,
  className,
}: AuditLogListProps) {
  return (
    <div className={cn("flex flex-col", className)}>
      <div className="hidden md:block">
        <AuditLogTable items={items} />
      </div>
      <div className="md:hidden">
        <AuditLogCardList items={items} />
      </div>
    </div>
  );
}
