"use client";

import { Parastoo, Vazirmatn } from "next/font/google";
import "./globals.css";
import StatusPage, {
  HOME_OUTLINE_ACTION,
} from "@/src/components/common/status-page";

const vazirmatn = Vazirmatn({
  subsets: ["arabic"],
  variable: "--font-vazirmatn",
  display: "swap",
});

const parastoo = Parastoo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-parastoo",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});

export default function GlobalError({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <html
      lang="fa"
      dir="rtl"
      className={`${vazirmatn.variable} ${parastoo.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <StatusPage
          plainLinks
          art="500"
          code="خطای ۵۰۰"
          title="توقف کوتاهی در تحریریه پیش آمده است"
          description="بارگذاری این صفحه با خطای موقت سرور روبه‌رو شد. لطفاً چند لحظه صبر کنید و دوباره امتحان کنید."
          retry={retry}
          actions={[HOME_OUTLINE_ACTION]}
        />
      </body>
    </html>
  );
}
