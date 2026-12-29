import { Suspense } from "react";

import AuditLogContentSkeleton from "@/src/components/dashboard/audit-log/audit-log-content-skeleton";
import AuditLogList from "@/src/components/dashboard/audit-log/audit-log-list";
import AuditLogToolbar from "@/src/components/dashboard/audit-log/audit-log-toolbar";
import InsightsIcon from "@/src/components/icons/insights-icon";
import EmptyState from "@/src/components/ui/empty-state";
import PageHeader from "@/src/components/ui/page-header";
import Pagination from "@/src/components/ui/pagination";
import { AUDIT_LOG_PATH } from "@/src/lib/constants/audit-log.constants";
import { requirePermission } from "@/src/lib/dal";
import { AUDIT_LOG_PAGE_SIZE, getAuditLogs } from "@/src/lib/db/audit-log";
import { getAuditLogPageHref } from "@/src/lib/utils/audit-log-hrefs";
import {
  auditLogSearchSchema,
  type AuditLogSearchParams,
} from "@/src/lib/validations/audit-log.schema";

type AuditLogPageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

const EMPTY_CARD_CLASS = "rounded-none border-0 shadow-none";

const AuditLog = async ({ searchParams }: AuditLogPageProps) => {
  // Layouts are not re-run on client navigation, so the page checks its own
  // permission as well. getAuditLogs still checks it before reading a row.
  await requirePermission({ auditLog: ["read"] });

  // Every field falls back to a safe default, so this cannot throw on a
  // hand-written URL.
  const params = auditLogSearchSchema.parse(await searchParams);

  return (
    <div className="mx-auto flex w-full max-w-dashboard flex-col gap-section-dashboard px-gutter-dashboard py-6">
      <PageHeader
        title="گزارش فعالیت‌ها"
        description="همه‌ی فعالیت‌های ثبت‌شده‌ی کاربران و مدیران سامانه"
      />
      <Suspense
        fallback={<AuditLogContentSkeleton />}
        key={JSON.stringify(params)}
      >
        <AuditLogContent params={params} />
      </Suspense>
    </div>
  );
};

async function AuditLogContent({ params }: { params: AuditLogSearchParams }) {
  const result = await getAuditLogs(params);

  return (
    <section
      aria-label="فهرست فعالیت‌ها"
      className="overflow-hidden rounded-card border border-border bg-surface shadow-card"
    >
      <div className="border-b border-border bg-surface-notebook px-card py-3">
        <AuditLogToolbar action={AUDIT_LOG_PATH} params={params} />
      </div>

      {result.items.length === 0 ? (
        <EmptyState
          icon={<InsightsIcon className="size-6" />}
          title="فعالیتی پیدا نشد"
          description="بازه‌ی زمانی یا فیلترها را تغییر دهید و دوباره تلاش کنید."
          className={EMPTY_CARD_CLASS}
        />
      ) : (
        <AuditLogList items={result.items} params={params} />
      )}

      {result.total > 0 ? (
        <Pagination
          page={result.page}
          pageCount={result.pageCount}
          total={result.total}
          pageSize={AUDIT_LOG_PAGE_SIZE}
          itemLabel="رویداد"
          label="صفحه‌بندی گزارش فعالیت‌ها"
          getHref={getAuditLogPageHref(params)}
          className="border-t border-border px-card py-4"
        />
      ) : null}
    </section>
  );
}

export default AuditLog;
