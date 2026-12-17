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
      className={isSheet ? "flex flex-col gap-5" : "flex flex-col"}
    >
      {groups.map((group, index) => (
        <div
          key={group.label}
          className={cn(
            isSheet ? "flex flex-col gap-2" : "flex flex-col gap-1",
            !isSheet && index > 0 && "mt-4",
          )}
        >
          <p
            className={
              isSheet
                ? "px-1 text-label text-subtle-foreground"
                : "px-3 pb-1 text-label text-subtle-foreground"
            }
          >
            {group.label}
          </p>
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
