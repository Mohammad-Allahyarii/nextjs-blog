import Link from "next/link";

import Chip from "@/src/components/ui/chip";
import {
  BLOG_PATH,
  CATEGORIES_PATH,
  getBlogCategoryPath,
} from "@/src/lib/constants/blog-routes.constants";
import type { PublicCategoryChip } from "@/src/lib/utils/public-categories.utils";

// The row scrolls sideways, so chips keep their width.
const CHIP_CLASS = "shrink-0";

type BlogFiltersProps = {
  /** The category chips in render order, built from the cached list by the page. */
  chips: PublicCategoryChip[];
};

export default function BlogFilters({ chips }: BlogFiltersProps) {
  // Without an active chip the reader sees the whole list, so "همه" is the
  // current page.
  const allActive = !chips.some((chip) => chip.isActive);

  return (
    <section aria-label="فیلتر و مرتب‌سازی" className="flex flex-col">
      <nav aria-label="دسته‌بندی‌ها">
        <ul className="no-scrollbar flex items-center gap-2 overflow-x-auto py-1">
          <li className="shrink-0">
            {/* The active chip points at the clean list, so a tap clears the filter. */}
            <Chip href={BLOG_PATH} active={allActive} className={CHIP_CLASS}>
              همه
            </Chip>
          </li>
          {chips.map((chip) => (
            <li key={chip.slug} className="shrink-0">
              <Chip
                href={chip.isActive ? BLOG_PATH : getBlogCategoryPath(chip.slug)}
                active={chip.isActive}
                className={CHIP_CLASS}
              >
                {chip.name}
              </Chip>
            </li>
          ))}
          <li className="shrink-0">
            <Link
              href={CATEGORIES_PATH}
              className="focus-ring motion-fast inline-flex min-h-control-touch items-center rounded-control px-2 text-label-md text-muted-foreground hover:text-primary lg:min-h-control-sm"
            >
              همه‌ی دسته‌ها
            </Link>
          </li>
        </ul>
      </nav>
    </section>
  );
}
