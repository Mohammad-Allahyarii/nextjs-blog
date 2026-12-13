"use client";

import { usePathname } from "next/navigation";

import SiteNavLink from "@/src/components/site/site-nav-link";
import { SITE_NAV_ITEMS } from "@/src/lib/constants/site-nav.constants";

const NAV_CLASS = "ms-12 hidden items-center gap-2 md:flex";

export default function SiteDesktopNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="ناوبری اصلی" className={NAV_CLASS}>
      {SITE_NAV_ITEMS.map((item) => (
        <SiteNavLink key={item.href} item={item} pathname={pathname} />
      ))}
    </nav>
  );
}

/**
 * The prerendered stand-in: the same links with no active state, so nothing
 * moves when the real nav streams in.
 */
export function SiteDesktopNavFallback() {
  return (
    <nav aria-label="ناوبری اصلی" className={NAV_CLASS}>
      {SITE_NAV_ITEMS.map((item) => (
        <SiteNavLink key={item.href} item={item} pathname={null} />
      ))}
    </nav>
  );
}
