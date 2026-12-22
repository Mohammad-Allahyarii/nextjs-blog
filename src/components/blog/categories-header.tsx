import Badge from "@/src/components/ui/badge";
import Breadcrumb from "@/src/components/ui/breadcrumb";
import { CATEGORIES_PATH } from "@/src/lib/constants/blog-routes.constants";
import { toPersianDigits } from "@/src/lib/utils/digits.utils";

type CategoriesHeaderProps = {
  /** Number of categories that the grid below lists. */
  count: number;
};

const COUNT_LABEL = "دسته‌بندی";

/**
 * Header band of the categories index: breadcrumb, category count, title and
 * description on the same ruled-notebook surface as the category page header.
 */
export default function CategoriesHeader({ count }: CategoriesHeaderProps) {
  const countLabel = `${toPersianDigits(String(count))} ${COUNT_LABEL}`;

  return (
    <section
      aria-labelledby="categories-title"
      className="relative overflow-hidden rounded-card border border-border bg-surface-notebook py-6 pe-6 ps-8 shadow-card md:py-8 md:pe-8 md:ps-section"
    >
      {/* Ruled paper lines, drawn with the rule-line token so dark mode follows. */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full text-rule-line opacity-75"
      >
        <defs>
          <pattern
            id="categories-ruled-lines"
            width="100"
            height="32"
            patternUnits="userSpaceOnUse"
          >
            <line
              x1="0"
              y1="31"
              x2="100"
              y2="31"
              stroke="currentColor"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#categories-ruled-lines)" />
      </svg>

      {/* Notebook margin line on the inline-start (right) edge in RTL. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 start-6 w-px bg-margin-rule opacity-55 md:start-10"
      />

      <div className="relative z-10 flex w-full flex-col gap-3 md:gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Breadcrumb
            items={[
              { label: "خانه", href: "/" },
              { label: "دسته‌ها", href: CATEGORIES_PATH },
            ]}
          />
          <Badge variant="info" className="px-4 py-1 tabular-nums">
            {countLabel}
          </Badge>
        </div>

        <h1
          id="categories-title"
          className="text-headline-lg text-foreground md:text-display-lg"
        >
          همه‌ی دسته‌ها
        </h1>

        <p className="text-body-md text-muted-foreground text-pretty md:text-body-lg">
          مقاله‌ها را بر اساس موضوع پیدا کنید.
        </p>
      </div>
    </section>
  );
}
