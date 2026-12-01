import type { NavGroup } from "@/src/lib/constants/dashboard.constants";
import type { NavBadgeCounts } from "@/src/lib/types/dashboardUi.types";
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
  return (
    <nav aria-label={label} className="flex flex-col">
      {groups.map((group, index) => (
        <div
          key={group.label}
          className={cn("flex flex-col gap-1", index > 0 && "mt-4")}
        >
          <p className="px-3 pb-1 text-label text-subtle-foreground">
            {group.label}
          </p>
          {group.items.map((item) => (
            <NavLink
              key={item.href}
              href={item.href}
              icon={item.icon}
              label={item.label}
              count={item.badge ? badgeCounts?.[item.badge] : undefined}
            />
          ))}
        </div>
      ))}
    </nav>
  );
}
