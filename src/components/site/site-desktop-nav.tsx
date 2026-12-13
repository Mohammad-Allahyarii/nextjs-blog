"use client";

import { usePathname, useSearchParams } from "next/navigation";

import SiteCategoriesMenu from "@/src/components/site/site-categories-menu";
import SiteNavLink from "@/src/components/site/site-nav-link";
import {
  SITE_NAV_ITEMS,
  type SiteNavCategory,
} from "@/src/lib/constants/site-nav.constants";

const NAV_CLASS = "ms-12 hidden items-center gap-2 md:flex";

type SiteDesktopNavProps = {
  categories: readonly SiteNavCategory[];
};

export default function SiteDesktopNav({ categories }: SiteDesktopNavProps) {
  const pathname = usePathname();
  const search = useSearchParams().toString();

  return (
    <nav aria-label="ناوبری اصلی" className={NAV_CLASS}>
      {SITE_NAV_ITEMS.map((item) =>
        item.menu === "categories" && categories.length > 0 ? (
          <SiteCategoriesMenu
            key={item.href}
            item={item}
            categories={categories}
            pathname={pathname}
            search={search}
          />
        ) : (
          <SiteNavLink key={item.href} item={item} pathname={pathname} />
        ),
      )}
    </nav>
  );
}

/**
 * The prerendered stand-in: the same links with no active state, so nothing
 * moves when the real nav streams in.
 */
export function SiteDesktopNavFallback({ categories }: SiteDesktopNavProps) {
  return (
    <nav aria-label="ناوبری اصلی" className={NAV_CLASS}>
      {SITE_NAV_ITEMS.map((item) =>
        item.menu === "categories" && categories.length > 0 ? (
          <SiteCategoriesMenu
            key={item.href}
            item={item}
            categories={categories}
            pathname={null}
            search=""
          />
        ) : (
          <SiteNavLink key={item.href} item={item} pathname={null} />
        ),
      )}
    </nav>
  );
}
