import Link from "next/link";

import { ButtonLink } from "@/src/components/common/Button";
import SearchBox from "@/src/components/ui/search-box";
import Select, { type SelectOption } from "@/src/components/ui/select";
import {
  BLOG_PATH,
  getBlogCategoryPath,
} from "@/src/lib/constants/blog-routes.constants";
import type { PublicCategoryChip } from "@/src/lib/utils/public-categories.utils";
import { cn } from "@/src/lib/utils/ui.utils";

const SORT_OPTIONS: SelectOption[] = [
  { value: "latest", label: "جدیدترین مقالات" },
  { value: "popular", label: "خواندنی‌ترین‌ها" },
  { value: "reading-time", label: "کوتاه‌ترین زمان مطالعه" },
];

const SECTION_ID = "blog-filters-heading";

const ALL_CATEGORIES_HREF = "/categories";

// A chip is one class set shared by the plain and the active state, so the row
// stays even and only the colors change.
const CHIP_CLASS = "inline-flex items-center h-9 rounded-chip px-4 text-body-sm motion-fast focus-ring";
const ACTIVE_CHIP_CLASS = "bg-foreground font-medium text-background";
const INACTIVE_CHIP_CLASS =
  "bg-surface text-muted-foreground shadow-card hover:bg-surface-muted";

type BlogFiltersProps = {
  /** The category chips in render order, built from the cached list by the page. */
  chips: PublicCategoryChip[];
};

export default function BlogFilters({ chips }: BlogFiltersProps) {
  // Without an active chip the reader sees the whole list, so "همه" is the
  // current page.
  const allActive = !chips.some((chip) => chip.isActive);

  return (
    <section aria-labelledby={SECTION_ID} className="flex flex-col gap-8">
      <h2 id={SECTION_ID} className="sr-only">
        جستجو و فیلتر مقاله‌ها
      </h2>

      {/* TODO(logic): submit the search and sort into searchParams */}
      <form
        role="search"
        className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between md:gap-6"
      >
        <SearchBox
          label="جستجو در مقاله‌ها"
          hideLabel
          placeholder="جستجو در میان عنوان‌ها، نویسندگان و مفاهیم..."
          className="w-full md:max-w-sm"
        />
        <Select
          label="مرتب‌سازی"
          hideLabel
          options={SORT_OPTIONS}
          defaultValue="latest"
          className="w-full md:w-64"
        />
      </form>

      <nav aria-label="دسته‌بندی‌ها">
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
            <ButtonLink href={ALL_CATEGORIES_HREF} variant="ghost" size="sm">
              همه‌ی دسته‌ها
            </ButtonLink>
          </li>
        </ul>
      </nav>
    </section>
  );
}
