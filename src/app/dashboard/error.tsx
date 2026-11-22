"use client";

import { Button } from "@/src/components/common/Button";

// StatusPage only accepts a link action, so this boundary builds its own
// layout to expose the retry callback the docs define for error.js.
export default function DashboardError({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <div className="flex min-h-60 flex-col items-center justify-center gap-3 px-gutter py-section-dashboard text-center">
      <h1 className="text-headline-sm text-foreground">مشکلی پیش آمد</h1>
      <p className="max-w-prose text-body-sm text-muted-foreground">
        در بارگذاری این بخش خطایی رخ داد. لطفاً دوباره تلاش کنید.
      </p>
      <Button type="button" onClick={() => retry()}>
        تلاش دوباره
      </Button>
    </div>
  );
}
