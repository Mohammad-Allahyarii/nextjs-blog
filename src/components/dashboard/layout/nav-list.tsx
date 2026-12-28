"use client";

import type { NavGroup } from "@/src/lib/constants/dashboard.constants";
import type {
  NavBadgeCounts,
  NavItem,
} from "@/src/lib/types/dashboardUi.types";
import NavLink from "./nav-link";
import { cn } from "@/src/lib/utils/ui.utils";

type NavListProps = {
  groups: NavGroup[];
  label?: string;
  badgeCounts?: NavBadgeCounts;
  /** Sidebar rows, or tiles in a three-column grid inside the more sheet. */
  variant?: "sidebar" | "sheet";
};

export default function NavList({
  groups,
  label = "منوی داشبورد",
  badgeCounts,
  variant = "sidebar",
}: NavListProps) {
  const isSheet = variant === "sheet";

  const renderItem = (item: NavItem) => (
    <NavLink
      key={item.href}
      href={item.href}
      icon={item.icon}
      label={item.label}
      variant={variant}
      count={item.badge ? badgeCounts?.[item.badge] : undefined}
    />
  );

  return (
    <nav
      aria-label={label}
      className={cn("flex flex-col", isSheet ? "gap-5" : "gap-1")}
    >
      {groups.map((group, index) => (
        <div
          key={group.label ?? `group-${index}`}
          className={cn(
            "flex flex-col",
            isSheet ? "gap-2" : "gap-1",
            !isSheet && index > 0 && "mt-3 border-t border-border pt-3",
          )}
        >
          {group.label !== undefined ? (
            <p
              className={
                isSheet
                  ? "px-1 text-label-sm text-subtle-foreground"
                  : "px-3 pb-1 text-label-sm text-subtle-foreground"
              }
            >
              {group.label}
            </p>
          ) : null}
          {isSheet ? (
            <div className="grid grid-cols-3 gap-2">
              {group.items.map(renderItem)}
            </div>
          ) : (
            group.items.map(renderItem)
          )}
        </div>
      ))}
    </nav>
  );
}
