"use client";

import StatusPage from "@/src/components/common/status-page";

export default function TagsError({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <StatusPage
      embedded
      code="خطا"
      title="بارگذاری فهرست برچسب‌ها ناموفق بود."
      description="مشکلی در دریافت اطلاعات رخ داد. می‌توانید دوباره تلاش کنید."
      retry={retry}
    />
  );
}
