"use client";

import StatusPage from "@/src/components/common/status-page";

export default function UsersError({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <StatusPage
      embedded
      code="خطا"
      title="بارگذاری فهرست کاربران ناموفق بود."
      description="مشکلی در دریافت اطلاعات رخ داد. می‌توانید دوباره تلاش کنید."
      retry={retry}
    />
  );
}
