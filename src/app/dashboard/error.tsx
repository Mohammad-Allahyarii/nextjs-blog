"use client";

import StatusPage from "@/src/components/common/status-page";

export default function DashboardError({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <StatusPage
      embedded
      code="خطا"
      title="مشکلی پیش آمد"
      description="در بارگذاری این بخش خطایی رخ داد. لطفاً دوباره تلاش کنید."
      retry={retry}
    />
  );
}
