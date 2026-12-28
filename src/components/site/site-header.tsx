import Link from "next/link";
import { Suspense } from "react";

import HeaderUserMenu from "@/src/components/site/header-user-menu";
import SiteDesktopNav, {
  SiteDesktopNavFallback,
} from "@/src/components/site/site-desktop-nav";
import SiteHeaderScroll from "@/src/components/site/site-header-scroll";
import SiteSearch, { SearchTrigger } from "@/src/components/site/site-search";
import ThemeToggle from "@/src/components/ui/theme-toggle";
import {
  getCachedPublicCategories,
  getCachedPublicTags,
} from "@/src/lib/cache/public-posts.cache";
import { BLOG_NAME } from "@/src/lib/constants/initial.constants";
import {
  SEARCH_SUGGESTED_CATEGORY_LIMIT,
  SEARCH_SUGGESTED_TAG_LIMIT,
} from "@/src/lib/constants/public-post.constants";
import {
  selectFilterCategories,
  selectSearchCategories,
} from "@/src/lib/utils/public-categories.utils";
import { selectSuggestedTags } from "@/src/lib/utils/public-tags.utils";

export default async function SiteHeader() {
  // The same cached list and the same selector as the /blog chips, so the header
  // panel and the filters can never show two different lists.
  const allCategories = await getCachedPublicCategories();
  const categories = selectFilterCategories(allCategories).map(
    ({ name, slug }) => ({ name, slug }),
  );

  // The search panel offers its own short lists, most used first.
  const searchCategories = selectSearchCategories(
    allCategories,
    SEARCH_SUGGESTED_CATEGORY_LIMIT,
  );
  const searchTags = selectSuggestedTags(
    await getCachedPublicTags(),
    SEARCH_SUGGESTED_TAG_LIMIT,
  );

  return (
    <SiteHeaderScroll>
      <div className="mx-auto flex h-16 w-full max-w-canvas items-center justify-between gap-4 px-gutter">
        <div className="flex min-w-0 items-center gap-6 md:gap-10">
          <Link
            href="/"
            className="focus-ring motion-fast inline-flex min-h-control-touch min-w-0 items-center gap-2 rounded-control text-title-lg text-foreground hover:text-primary lg:min-h-control-sm"
          >
            <span
              aria-hidden="true"
              className="size-2.5 shrink-0 rounded-chip bg-primary"
            />
            <span className="truncate">{BLOG_NAME}</span>
          </Link>

          {/* usePathname() and useSearchParams() suspend while the page
              prerenders, so each nav streams in over a fallback with the same
              links and no active state. */}
          <Suspense fallback={<SiteDesktopNavFallback categories={categories} />}>
            <SiteDesktopNav categories={categories} />
          </Suspense>
        </div>

        <div className="flex shrink-0 items-center gap-1 md:gap-2">
          {/* The trigger reads the query of the address, so it streams in over
              the same closed button. */}
          <Suspense fallback={<SearchTrigger />}>
            <SiteSearch tags={searchTags} categories={searchCategories} />
          </Suspense>
          <ThemeToggle menuItemClassName="min-h-control-touch lg:min-h-control-sm" />
          <HeaderUserMenu />
        </div>
      </div>
    </SiteHeaderScroll>
  );
}
