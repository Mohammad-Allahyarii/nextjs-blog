import Link from "next/link";

import BlogSearchBox from "@/src/components/blog/blog-search-box";
import {
  BLOG_PATH,
  getBlogCategoryPath,
} from "@/src/lib/constants/blog-routes.constants";
import type { PublicCategoryChip } from "@/src/lib/utils/public-categories.utils";
import { cn } from "@/src/lib/utils/ui.utils";

const SECTION_ID = "blog-filters-heading";

const ALL_CATEGORIES_HREF = "/categories";

// A chip is one class set shared by the plain and the active state, so the row
// stays even and only the colors change.
const CHIP_CLASS = "inline-flex items-center h-9 rounded-chip px-4 text-body-sm motion-fast focus-ring";
const ACTIVE_CHIP_CLASS = "bg-primary-soft text-primary-soft-foreground";
const INACTIVE_CHIP_CLASS =
  "bg-surface text-muted-foreground shadow-card hover:bg-surface-muted";

type BlogFiltersProps = {
  /** The category chips in render order, built from the cached list by the page. */
  chips: PublicCategoryChip[];
  /** The search this page shows, so the field starts with it. */
  query?: string | null;
  /** A search replaces the chips, so the page hides the whole row. */
  showCategories?: boolean;
};

export default function BlogFilters({
  chips,
  query = null,
  showCategories = true,
}: BlogFiltersProps) {
  // Without an active chip the reader sees the whole list, so "همه" is the
  // current page.
  const allActive = !chips.some((chip) => chip.isActive);

  return (
    <section
      aria-labelledby={SECTION_ID}
      className="mt-8 md:mt-10 mb-8 md:mb-10 flex flex-col"
    >
      <h2 id={SECTION_ID} className="sr-only">
        جستجو و فیلتر مقاله‌ها
      </h2>

      <BlogSearchBox key={query ?? ""} query={query} />

      {showCategories ? (
        <nav aria-label="دسته‌بندی‌ها" className="mt-5">
          <ul className="flex items-center gap-3 overflow-x-auto pb-2">
            <li className="shrink-0">
              {/* The active chip points at the clean list, so a tap clears the filter. */}
              <Link
                href={BLOG_PATH}
                aria-current={allActive ? "page" : undefined}
                className={cn(
                  CHIP_CLASS,
                  allActive ? ACTIVE_CHIP_CLASS : INACTIVE_CHIP_CLASS,
                )}
              >
                همه
              </Link>
            </li>
            {chips.map((chip) => (
              <li key={chip.slug} className="shrink-0">
                <Link
                  href={chip.isActive ? BLOG_PATH : getBlogCategoryPath(chip.slug)}
                  aria-current={chip.isActive ? "page" : undefined}
                  className={cn(
                    CHIP_CLASS,
                    chip.isActive ? ACTIVE_CHIP_CLASS : INACTIVE_CHIP_CLASS,
                  )}
                >
                  {chip.name}
                </Link>
              </li>
            ))}
            <li className="shrink-0">
              <Link
                href={ALL_CATEGORIES_HREF}
                className="text-body-sm text-muted-foreground focus-ring rounded-control motion-fast"
              >
                همه‌ی دسته‌ها
              </Link>
            </li>
          </ul>
        </nav>
      ) : null}
    </section>
  );
}
