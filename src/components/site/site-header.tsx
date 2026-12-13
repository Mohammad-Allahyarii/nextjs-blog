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
import { getCachedPublicCategories } from "@/src/lib/cache/public-posts.cache";
import { BLOG_NAME } from "@/src/lib/constants/initial.constants";
import { selectFilterCategories } from "@/src/lib/utils/public-categories.utils";

export default async function SiteHeader() {
  // The same cached list and the same selector as the /blog chips, so the header
  // panel and the filters can never show two different lists.
  const categories = selectFilterCategories(
    await getCachedPublicCategories(),
  ).map(({ name, slug }) => ({ name, slug }));

  return (
    <SiteHeaderScroll>
      <div className="mx-auto flex h-16 w-full max-w-canvas items-center justify-between px-gutter md:h-18">
        <div className="flex items-center">
          {/* First in the row, so in a right-to-left page the phone toggle sits
              at the far right, just before the blog name. */}
          <Suspense fallback={<SiteMobileNavFallback />}>
            <SiteMobileNav categories={categories} />
          </Suspense>

          <Link
            href="/"
            className="focus-ring motion-fast rounded-control text-headline-sm text-foreground hover:text-primary"
          >
            {BLOG_NAME}
          </Link>

          {/* usePathname() and useSearchParams() suspend while the page
              prerenders, so each nav streams in over a fallback with the same
              links and no active state. */}
          <Suspense fallback={<SiteDesktopNavFallback categories={categories} />}>
            <SiteDesktopNav categories={categories} />
          </Suspense>
        </div>

        <div className="flex items-center gap-1 md:gap-4">
          <ThemeToggle />
          <HeaderUserMenu />
        </div>
      </div>
    </SiteHeaderScroll>
  );
}
