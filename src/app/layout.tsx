import type { Metadata } from "next";
import { Parastoo, Vazirmatn } from "next/font/google";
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

// Article face, exposed as --font-article in globals.css. preload is off
// because nothing uses font-article yet.
const parastoo = Parastoo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-parastoo",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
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
      className={`${vazirmatn.variable} ${parastoo.variable} h-full antialiased`}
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
