import { Suspense } from "react";

import AuditLogList from "@/src/components/dashboard/audit-log/audit-log-list";
import AuditLogToolbar from "@/src/components/dashboard/audit-log/audit-log-toolbar";
import PageHeader from "@/src/components/ui/page-header";
import Pagination from "@/src/components/ui/pagination";
import Skeleton from "@/src/components/ui/skeleton";
import { AUDIT_LOG_PATH } from "@/src/lib/constants/audit-log.constants";
import { requirePermission } from "@/src/lib/dal";
import { getAuditLogs } from "@/src/lib/db/audit-log";
import { getAuditLogPageHref } from "@/src/lib/utils/audit-log-hrefs";
import {
  auditLogSearchSchema,
  type AuditLogSearchParams,
} from "@/src/lib/validations/audit-log.schema";

type AuditLogPageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

const AuditLogListSkeleton = () => {
  return (
    <div aria-busy="true" className="flex flex-col gap-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="h-16 w-full" />
      ))}
    </div>
  );
};

const AuditLog = async ({ searchParams }: AuditLogPageProps) => {
  // Layouts are not re-run on client navigation, so the page checks its own
  // permission as well. getAuditLogs still checks it before reading a row.
  await requirePermission({ auditLog: ["read"] });

  // Every field falls back to a safe default, so this cannot throw on a
  // hand-written URL.
  const params = auditLogSearchSchema.parse(await searchParams);

  return (
    <div className="flex flex-col gap-section-dashboard px-gutter py-section-dashboard">
      <PageHeader
        title="گزارش فعالیت‌ها"
        description="همه‌ی فعالیت‌های ثبت‌شده‌ی کاربران و مدیران سامانه"
      />
      <AuditLogToolbar action={AUDIT_LOG_PATH} params={params} />
      <Suspense
        fallback={<AuditLogListSkeleton />}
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
    <>
      <AuditLogList items={result.items} params={params} />
      <Pagination
        page={result.page}
        pageCount={result.pageCount}
        getHref={getAuditLogPageHref(params)}
      />
    </>
  );
}

export default AuditLog;
