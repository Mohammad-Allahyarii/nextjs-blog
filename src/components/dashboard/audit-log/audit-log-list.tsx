import AuditLogCardList from "@/src/components/dashboard/audit-log/audit-log-card-list";
import AuditLogTable from "@/src/components/dashboard/audit-log/audit-log-table";
import InsightsIcon from "@/src/components/icons/insights-icon";
import EmptyState from "@/src/components/ui/empty-state";
import type { AuditLogListItem } from "@/src/lib/types/audit-log.types";
import { cn } from "@/src/lib/utils/ui.utils";
import type { AuditLogSearchParams } from "@/src/lib/validations/audit-log.schema";

type AuditLogListProps = {
  items: AuditLogListItem[];
  params: AuditLogSearchParams;
  className?: string;
};

export default function AuditLogList({
  items,
  params,
  className,
}: AuditLogListProps) {
  if (items.length === 0) {
    return (
      <EmptyState
        icon={<InsightsIcon className="size-6" />}
        title="فعالیتی پیدا نشد"
        description="بازه‌ی زمانی یا فیلترها را تغییر دهید و دوباره تلاش کنید."
        className={className}
      />
    );
  }

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="hidden md:block">
        <AuditLogTable items={items} params={params} />
      </div>
      <div className="md:hidden">
        <AuditLogCardList items={items} params={params} />
      </div>
    </div>
  );
}
