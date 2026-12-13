import Link from "next/link";
import { Suspense } from "react";

import HeaderUserMenu from "@/src/components/site/header-user-menu";
import SiteDesktopNav, {
  SiteDesktopNavFallback,
} from "@/src/components/site/site-desktop-nav";
import SiteHeaderScroll from "@/src/components/site/site-header-scroll";
import SiteMobileNav, {
  SiteMobileNavFallback,
} from "@/src/components/site/site-mobile-nav";
import ThemeToggle from "@/src/components/site/theme-toggle";
import { BLOG_NAME } from "@/src/lib/constants/initial.constants";

export default function SiteHeader() {
  return (
    <SiteHeaderScroll>
      <div className="mx-auto flex h-16 w-full max-w-canvas items-center justify-between px-gutter md:h-18">
        <div className="flex items-center">
          <Link
            href="/"
            className="focus-ring motion-fast rounded-control text-headline-sm text-foreground hover:text-primary"
          >
            {BLOG_NAME}
          </Link>

          {/* usePathname() suspends while the page prerenders, so each nav
              streams in over a fallback with the same links and no active
              state. */}
          <Suspense fallback={<SiteDesktopNavFallback />}>
            <SiteDesktopNav />
          </Suspense>
        </div>

        <div className="flex items-center gap-1 md:gap-4">
          <ThemeToggle />
          <Suspense fallback={<SiteMobileNavFallback />}>
            <SiteMobileNav />
          </Suspense>
          <HeaderUserMenu />
        </div>
      </div>
    </SiteHeaderScroll>
  );
}
