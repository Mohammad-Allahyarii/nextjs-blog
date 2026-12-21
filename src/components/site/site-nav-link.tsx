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

// The header nav links share one underline style: the active link carries a
// primary rule under the label, the idle link a transparent rule of the same
// width so the row never jumps.
export const NAV_LINK_BASE =
  "focus-ring motion-fast inline-block border-b-2 px-1 py-1 text-label-lg";
export const NAV_LINK_ACTIVE = "border-primary text-primary";
export const NAV_LINK_IDLE =
  "border-transparent text-muted-foreground hover:text-foreground";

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
