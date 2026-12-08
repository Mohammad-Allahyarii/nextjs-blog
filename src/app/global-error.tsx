"use client";

import "./globals.css";

export default function GlobalError({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <html lang="fa" dir="rtl">
      <body className="bg-background text-foreground">
        <main className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-background px-5 text-center">
          <h1 className="text-headline-sm text-foreground">مشکلی پیش آمد</h1>
          <p className="max-w-prose text-body-sm text-muted-foreground">
            خطایی غیرمنتظره رخ داد. لطفاً دوباره تلاش کنید.
          </p>
          <button
            type="button"
            onClick={() => retry()}
            className="rounded-control bg-primary px-4 py-2 text-label text-on-primary hover:bg-primary-hover"
          >
            تلاش دوباره
          </button>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a
            href="/"
            className="rounded-control px-4 py-2 text-label text-muted-foreground hover:text-foreground"
          >
            بازگشت به صفحه‌ی اصلی
          </a>
        </main>
      </body>
    </html>
  );
}
