import type { Metadata } from "next";
import { Vazirmatn } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import DevNavbar from "@/src/components/dev/dev-navbar";
import {
  AppToaster,
  AppToasterFallback,
} from "@/src/components/ui/app-toaster";
import RouteProgress from "@/src/components/ui/route-progress";
import ThemeProvider from "@/src/components/ui/theme-provider";
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
} from "@/src/lib/constants/site.constants";

const vazirmatn = Vazirmatn({
  subsets: ["arabic"],
  variable: "--font-vazirmatn",
  display: "swap",
});

export const metadata: Metadata = {
  // Every relative canonical and OG image is resolved against this origin.
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  openGraph: {
    type: "website",
    locale: "fa_IR",
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fa"
      dir="rtl"
      className={`${vazirmatn.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <RouteProgress>{children}</RouteProgress>
          {/* usePathname() in DevNavbar suspends on dynamic routes during prerendering. */}
          {process.env.NODE_ENV === "development" ? (
            <Suspense fallback={null}>
              <DevNavbar />
            </Suspense>
          ) : null}
          {/* Mounted once here, as a page sibling, so every route can show a toast.
              usePathname() suspends on dynamic routes during prerendering. */}
          <Suspense fallback={<AppToasterFallback />}>
            <AppToaster />
          </Suspense>
        </ThemeProvider>
      </body>
    </html>
  );
}
