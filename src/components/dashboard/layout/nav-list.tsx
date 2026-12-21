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
};

export default function NavList({
  groups,
  label = "منوی داشبورد",
  badgeCounts,
}: NavListProps) {
  const renderItem = (item: NavItem) => (
    <NavLink
      key={item.href}
      href={item.href}
      icon={item.icon}
      label={item.label}
      count={item.badge ? badgeCounts?.[item.badge] : undefined}
    />
  );

  return (
    <nav aria-label={label} className="flex flex-col gap-1">
      {groups.map((group, index) => (
        <div
          key={group.label}
          className={cn(
            "flex flex-col gap-1",
            index > 0 && "mt-3 border-t border-border pt-3",
          )}
        >
          <p className="px-3 pb-1 text-label-sm text-subtle-foreground">
            {group.label}
          </p>
          {group.items.map(renderItem)}
        </div>
      ))}
    </nav>
  );
}
