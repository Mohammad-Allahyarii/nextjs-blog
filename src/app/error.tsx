"use client";

import { Button, ButtonLink } from "@/src/components/common/Button";

export default function RootError({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <div className="flex min-h-60 flex-col items-center justify-center gap-3 px-gutter py-section-dashboard text-center">
      <h1 className="text-headline-sm text-foreground">مشکلی پیش آمد</h1>
      <p className="max-w-prose text-body-sm text-muted-foreground">
        خطایی غیرمنتظره رخ داد. لطفاً دوباره تلاش کنید.
      </p>
      <Button type="button" onClick={() => retry()}>
        تلاش دوباره
      </Button>
      <ButtonLink href="/" variant="link">
        بازگشت به صفحه‌ی اصلی
      </ButtonLink>
    </div>
  );
}
