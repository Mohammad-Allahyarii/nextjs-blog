import Link from "next/link";

import ChevronIcon from "@/src/components/icons/chevron-icon";
import { cn } from "@/src/lib/utils/ui.utils";

export type BreadcrumbItem = {
  label: string;
  href?: string;
};

type BreadcrumbProps = {
  items: readonly BreadcrumbItem[];
  /** Accessible name of the navigation landmark. */
  label?: string;
  className?: string;
};

const LINK_CLASS =
  "focus-ring motion-fast inline-flex min-h-control-touch items-center rounded-control text-label-md text-subtle-foreground hover:text-primary lg:min-h-0";
const CURRENT_CLASS = "text-label-md text-primary";
const ITEM_CLASS = "text-label-md text-subtle-foreground";

export default function Breadcrumb({
  items,
  label = "مسیر صفحه",
  className,
}: BreadcrumbProps) {
  if (items.length === 0) return null;

  return (
    <nav aria-label={label} className={cn("flex items-center", className)}>
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <li
              key={`${item.label}-${index}`}
              className="flex items-center gap-1"
            >
              {isLast ? (
                <span aria-current="page" className={CURRENT_CLASS}>
                  {item.label}
                </span>
              ) : item.href !== undefined ? (
                <Link href={item.href} className={LINK_CLASS}>
                  {item.label}
                </Link>
              ) : (
                <span className={ITEM_CLASS}>{item.label}</span>
              )}
              {isLast ? null : (
                <ChevronIcon
                  direction="end"
                  className="size-4 shrink-0 text-subtle-foreground"
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
