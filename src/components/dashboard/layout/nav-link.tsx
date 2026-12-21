"use client";

import Icon from "@/src/components/icons/icon";
import Badge from "@/src/components/ui/badge";
import type { NavItem } from "@/src/lib/types/dashboardUi.types";
import {
  formatBadgeCount,
  formatBadgeLabel,
} from "@/src/lib/utils/nav-badge.utils";
import { cn } from "@/src/lib/utils/ui.utils";
import Link from "next/link";
import { usePathname } from "next/navigation";

type NavLinkProps = Pick<NavItem, "href" | "icon" | "label"> & {
  count?: number;
};

// Sidebar and drawer rows share one row style: a soft primary pill marks the
// current page, the others stay muted and tint on hover.
const BASE_CLASS =
  "focus-ring motion-fast flex h-11 items-center gap-3 rounded-control px-3 font-medium";
const ACTIVE_CLASS = "bg-primary-soft text-primary-soft-foreground";
const IDLE_CLASS =
  "text-muted-foreground hover:bg-surface-muted hover:text-foreground";

export default function NavLink({
  href,
  icon,
  label,
  count,
}: NavLinkProps) {
  const pathname = usePathname();
  const active = pathname === href;

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(BASE_CLASS, active ? ACTIVE_CLASS : IDLE_CLASS)}
    >
      <Icon name={icon} className="size-5 shrink-0" />
      <span className="truncate text-label-md">{label}</span>
      {count !== undefined && count > 0 ? (
        <>
          <span aria-hidden="true" className="ms-auto shrink-0">
            <Badge variant="info">{formatBadgeCount(count)}</Badge>
          </span>
          <span className="sr-only">{formatBadgeLabel(count)}</span>
        </>
      ) : null}
    </Link>
  );
}
