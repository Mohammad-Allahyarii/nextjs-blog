import Badge from "@/src/components/ui/badge";
import Breadcrumb from "@/src/components/ui/breadcrumb";
import { CATEGORIES_PATH } from "@/src/lib/constants/blog-routes.constants";
import type { PublicCategory } from "@/src/lib/types/public-category.types";
import { toPersianDigits } from "@/src/lib/utils/digits.utils";

type CategoryHeaderProps = {
  category: Pick<
    PublicCategory,
    "name" | "slug" | "description" | "publishedPostCount"
  >;
};

const COUNT_LABEL = "نوشته";

/**
 * Header band of the category page: breadcrumb, post count, title and
 * description on a ruled-notebook surface with the red margin line.
 */
export default function CategoryHeader({ category }: CategoryHeaderProps) {
  const description = category.description?.trim() ?? "";
  const count = `${toPersianDigits(String(category.publishedPostCount))} ${COUNT_LABEL}`;

  return (
    <section
      aria-labelledby="category-title"
      className="relative overflow-hidden rounded-card border border-border bg-surface-notebook py-6 pe-6 ps-8 shadow-card md:py-8 md:pe-8 md:ps-section"
    >
      {/* Ruled paper lines, drawn with the rule-line token so dark mode follows. */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full text-rule-line opacity-75"
      >
        <defs>
          <pattern
            id="category-ruled-lines"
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
        <rect width="100%" height="100%" fill="url(#category-ruled-lines)" />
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
              { label: category.name },
            ]}
          />
          <Badge variant="info" className="px-4 py-1 tabular-nums">
            {count}
          </Badge>
        </div>

        <h1
          id="category-title"
          className="text-headline-lg text-foreground md:text-display-lg"
        >
          {category.name}
        </h1>

        {description !== "" ? (
          <p className="text-body-md text-muted-foreground text-pretty md:text-body-lg">
            {description}
          </p>
        ) : null}
      </div>
    </section>
  );
}
