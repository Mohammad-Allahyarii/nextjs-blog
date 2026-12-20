import Link from "next/link";

import BlogSearchBox from "@/src/components/blog/blog-search-box";
import Chip from "@/src/components/ui/chip";
import {
  BLOG_PATH,
  getBlogCategoryPath,
} from "@/src/lib/constants/blog-routes.constants";
import type { PublicCategoryChip } from "@/src/lib/utils/public-categories.utils";

const SECTION_ID = "blog-filters-heading";

const ALL_CATEGORIES_HREF = "/categories";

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
          <ul className="no-scrollbar flex items-center gap-2 overflow-x-auto py-1">
            <li className="shrink-0">
              {/* The active chip points at the clean list, so a tap clears the filter. */}
              <Chip href={BLOG_PATH} active={allActive}>
                همه
              </Chip>
            </li>
            {chips.map((chip) => (
              <li key={chip.slug} className="shrink-0">
                <Chip
                  href={chip.isActive ? BLOG_PATH : getBlogCategoryPath(chip.slug)}
                  active={chip.isActive}
                >
                  {chip.name}
                </Chip>
              </li>
            ))}
            <li className="shrink-0">
              <Link
                href={ALL_CATEGORIES_HREF}
                className="rounded-control text-label-md text-muted-foreground motion-fast focus-ring hover:text-primary"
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
