"use client";

import StatusPage, {
  HOME_OUTLINE_ACTION,
} from "@/src/components/common/status-page";

export default function RootError({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <StatusPage
      art="500"
      code="خطای ۵۰۰"
      title="توقف کوتاهی در تحریریه پیش آمده است"
      description="بارگذاری این صفحه با خطای موقت سرور روبه‌رو شد. لطفاً چند لحظه صبر کنید و دوباره امتحان کنید."
      retry={retry}
      actions={[HOME_OUTLINE_ACTION]}
    />
  );
}
