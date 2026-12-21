import Link from "next/link";

import ChevronIcon from "@/src/components/icons/chevron-icon";
import { getBlogCategoryPath } from "@/src/lib/constants/blog-routes.constants";
import type { PublicCategory } from "@/src/lib/types/public-category.types";
import { toPersianDigits } from "@/src/lib/utils/digits.utils";
import { cn } from "@/src/lib/utils/ui.utils";
import type {
  HomeCategoryTileLayout,
  HomeCategoryTone,
} from "./home-category-layout";

type HomeCategoryTileProps = {
  category: PublicCategory;
  layout: HomeCategoryTileLayout;
};

const TONE_BACKGROUND: Record<HomeCategoryTone, string> = {
  tinted: "bg-primary-soft",
  surface: "bg-surface",
  notebook: "bg-surface-notebook",
};

const FOCUS_OUTLINE =
  "has-[[data-card-link]:focus-visible]:outline-2 has-[[data-card-link]:focus-visible]:outline-offset-2 has-[[data-card-link]:focus-visible]:outline-primary";

/**
 * Typographic category tile of the home bento grid: name, real post count
 * and an end chevron. Size and tint come from the tile position, not the data.
 */
export default function HomeCategoryTile({
  category,
  layout,
}: HomeCategoryTileProps) {
  const isTinted = layout.tone === "tinted";
  const headingTone = isTinted
    ? "text-primary-soft-foreground group-hover:text-primary"
    : "text-foreground group-hover:text-primary";
  const metaTone = isTinted
    ? "text-primary-soft-foreground"
    : "text-subtle-foreground";
  const headingSize = layout.large
    ? "text-title-lg lg:text-headline-lg"
    : "text-title-lg lg:text-headline-md";

  return (
    <article
      className={cn(
        "group relative grid min-h-18 grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 rounded-card border border-border p-card text-start shadow-card motion-lift hover:-translate-y-1 hover:border-border-strong hover:shadow-card-hover motion-reduce:hover:translate-y-0 lg:min-h-45 lg:items-start lg:content-between",
        layout.large && "lg:p-featured",
        layout.spanClass,
        TONE_BACKGROUND[layout.tone],
        FOCUS_OUTLINE,
      )}
    >
      <h3
        className={`col-start-1 row-start-1 ${headingSize} ${headingTone} motion-fast`}
      >
        {/* The pseudo-element makes the whole tile clickable while keeping one link. */}
        <Link
          href={getBlogCategoryPath(category.slug)}
          data-card-link
          className="rounded-control after:absolute after:inset-0 focus-visible:outline-none"
        >
          {category.name}
        </Link>
      </h3>

      <ChevronIcon
        direction="end"
        className={`col-start-2 row-start-1 row-span-2 size-5 shrink-0 self-center group-hover:text-primary motion-fast lg:row-span-1 lg:size-6 lg:self-start ${metaTone}`}
      />

      <span
        className={`col-start-1 row-start-2 text-label-md tabular-nums ${metaTone}`}
      >
        {toPersianDigits(String(category.publishedPostCount))} مقاله
      </span>
    </article>
  );
}
