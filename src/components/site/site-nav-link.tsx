import Link from "next/link";

import type { SiteNavItem } from "@/src/lib/constants/site-nav.constants";
import {
  getNavActiveState,
  type NavActiveState,
} from "@/src/lib/utils/site-nav.utils";
import { cn } from "@/src/lib/utils/ui.utils";

const ARIA_CURRENT: Record<Exclude<NavActiveState, null>, "page" | "true"> = {
  exact: "page",
  parent: "true",
};

// The category links reuse these, so a category looks exactly like a nav link.
export const NAV_LINK_BASE =
  "focus-ring motion-fast rounded-control px-3 py-2 text-body-md";
export const NAV_LINK_ACTIVE = "bg-surface-muted text-foreground";
export const NAV_LINK_IDLE = "text-muted-foreground hover:text-foreground";

type SiteNavLinkProps = {
  item: SiteNavItem;
  /** null during prerendering, when the pathname is not known yet. */
  pathname: string | null;
  /** The mobile panel stacks full-width rows; the desktop nav keeps them inline. */
  block?: boolean;
  onNavigate?: () => void;
};

export default function SiteNavLink({
  item,
  pathname,
  block = false,
  onNavigate,
}: SiteNavLinkProps) {
  const active =
    pathname === null ? null : getNavActiveState(pathname, item.href);

  return (
    <Link
      href={item.href}
      aria-current={active === null ? undefined : ARIA_CURRENT[active]}
      onClick={onNavigate}
      className={cn(
        NAV_LINK_BASE,
        block ? "flex w-full items-center" : "inline-flex items-center",
        active === null ? NAV_LINK_IDLE : NAV_LINK_ACTIVE,
      )}
    >
      {item.label}
    </Link>
  );
}
