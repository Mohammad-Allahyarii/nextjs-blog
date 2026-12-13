"use client";

import Link from "next/link";
import { useState } from "react";

import ChevronIcon from "@/src/components/icons/chevron-icon";
import SiteNavLink, {
  NAV_LINK_ACTIVE,
  NAV_LINK_BASE,
  NAV_LINK_IDLE,
} from "@/src/components/site/site-nav-link";
import { getBlogCategoryPath } from "@/src/lib/constants/blog-routes.constants";
import type {
  SiteNavCategory,
  SiteNavItem,
} from "@/src/lib/constants/site-nav.constants";
import { getActiveCategorySlug } from "@/src/lib/utils/site-nav.utils";
import { cn } from "@/src/lib/utils/ui.utils";

const SUB_LIST_ID = "site-mobile-categories";
const OPEN_LABEL = "باز کردن دسته‌بندی‌ها";
const CLOSE_LABEL = "بستن دسته‌بندی‌ها";
const ALL_CATEGORIES_LABEL = "همه‌ی دسته‌ها";

const CATEGORY_LINK_CLASS = cn(
  NAV_LINK_BASE,
  "flex w-full items-center text-body-sm",
);

type SiteMobileCategoriesProps = {
  item: SiteNavItem;
  categories: readonly SiteNavCategory[];
  /** null during prerendering, when the route is not known yet. */
  pathname: string | null;
  search: string;
  onNavigate?: () => void;
};

/**
 * The nested list of the mobile panel. It starts collapsed and never reacts to
 * hover, because a finger has no pointer to leave with.
 */
export default function SiteMobileCategories({
  item,
  categories,
  pathname,
  search,
  onNavigate,
}: SiteMobileCategoriesProps) {
  const [isOpen, setIsOpen] = useState(false);
  const activeSlug =
    pathname === null ? null : getActiveCategorySlug(pathname, search);

  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-1">
        <div className="min-w-0 flex-1">
          <SiteNavLink item={item} pathname={pathname} block />
        </div>

        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={SUB_LIST_ID}
          aria-label={isOpen ? CLOSE_LABEL : OPEN_LABEL}
          onClick={() => setIsOpen(!isOpen)}
          className="focus-ring motion-fast grid size-11 shrink-0 place-items-center rounded-control text-muted-foreground hover:bg-surface-muted hover:text-foreground"
        >
          <ChevronIcon direction={isOpen ? "up" : "down"} className="size-4" />
        </button>
      </div>

      {/* The hidden attribute keeps a closed list out of the tab order while the
          id stays in the page for aria-controls. */}
      <ul
        id={SUB_LIST_ID}
        hidden={!isOpen}
        className="flex flex-col gap-0.5 pb-1 ps-4"
      >
        {categories.map((category) => {
          const isActive = category.slug === activeSlug;

          return (
            <li key={category.slug} className="min-w-0">
              <Link
                href={getBlogCategoryPath(category.slug)}
                aria-current={isActive ? "page" : undefined}
                onClick={onNavigate}
                className={cn(
                  CATEGORY_LINK_CLASS,
                  isActive ? NAV_LINK_ACTIVE : NAV_LINK_IDLE,
                )}
              >
                <span className="min-w-0 truncate">{category.name}</span>
              </Link>
            </li>
          );
        })}

        <li className="mt-1 border-t border-border pt-1">
          <Link
            href="/categories"
            onClick={onNavigate}
            className={cn(CATEGORY_LINK_CLASS, NAV_LINK_IDLE)}
          >
            <span className="truncate">{ALL_CATEGORIES_LABEL}</span>
          </Link>
        </li>
      </ul>
    </div>
  );
}
