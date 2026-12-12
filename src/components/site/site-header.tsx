import Link from "next/link";

import HeaderUserMenu from "@/src/components/site/header-user-menu";
import ThemeToggle from "@/src/components/site/theme-toggle";
import { BLOG_PATH } from "@/src/lib/constants/blog-routes.constants";
import { BLOG_NAME } from "@/src/lib/constants/initial.constants";

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-canvas items-center justify-between px-gutter md:h-18">
        <div className="flex items-center">
          <Link
            href="/"
            className="focus-ring motion-fast rounded-control text-headline-sm text-foreground hover:text-primary"
          >
            {BLOG_NAME}
          </Link>

          <nav
            aria-label="ناوبری اصلی"
            className="ms-12 hidden items-center gap-8 md:flex"
          >
            <Link
              href="/"
              className="focus-ring motion-fast rounded-control text-body-md text-foreground"
            >
              خانه
            </Link>
            <Link
              href={BLOG_PATH}
              className="focus-ring motion-fast rounded-control text-body-md text-muted-foreground hover:text-foreground"
            >
              مقالات
            </Link>
            <Link
              href="/categories"
              className="focus-ring motion-fast rounded-control text-body-md text-muted-foreground hover:text-foreground"
            >
              دسته‌بندی‌ها
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          <ThemeToggle />
          <HeaderUserMenu />
        </div>
      </div>
    </header>
  );
}
