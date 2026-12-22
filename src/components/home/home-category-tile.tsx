import Link from "next/link";

import NotebookCover from "@/src/components/blog/notebook-cover";
import ChevronIcon from "@/src/components/icons/chevron-icon";
import { getCategoryPath } from "@/src/lib/constants/blog-routes.constants";
import type { PublicCategory } from "@/src/lib/types/public-category.types";
import { buildCoverImageUrl } from "@/src/lib/utils/cloudinary.utils";
import { toPersianDigits } from "@/src/lib/utils/digits.utils";
import { cn } from "@/src/lib/utils/ui.utils";
import type {
  HomeCategoryTileLayout,
  HomeCategoryTone,
} from "./home-category-layout";

type HomeCategoryTileProps = {
  category: PublicCategory;
  /** Bento position of the home grid; the index variant uses a plain cell. */
  layout?: HomeCategoryTileLayout;
  /**
   * `home` is the typographic bento tile; `index` is the cover tile of the
   * categories page with a clamped description and a full-card link.
   */
  variant?: "home" | "index";
  /** Needed to build the cover URL of the index variant. */
  cloudName?: string;
  /** Keeps the outline right: h2 under a page h1, h3 under a home section. */
  headingLevel?: "h2" | "h3";
};

const DEFAULT_LAYOUT: HomeCategoryTileLayout = {
  spanClass: "",
  tone: "surface",
  large: false,
};

const TONE_BACKGROUND: Record<HomeCategoryTone, string> = {
  tinted: "bg-primary-soft",
  surface: "bg-surface",
  notebook: "bg-surface-notebook",
};

const FOCUS_OUTLINE =
  "has-[[data-card-link]:focus-visible]:outline-2 has-[[data-card-link]:focus-visible]:outline-offset-2 has-[[data-card-link]:focus-visible]:outline-primary";

/**
 * Category tile used by the home bento grid and the categories index page:
 * one link, the real post count and an end chevron. The home variant is
 * typographic and takes its size and tint from the tile position; the index
 * variant adds the cover, a clamped description and the same notebook fallback
 * as the post cards.
 */
export default function HomeCategoryTile({
  category,
  layout = DEFAULT_LAYOUT,
  variant = "home",
  cloudName,
  headingLevel = "h3",
}: HomeCategoryTileProps) {
  const Heading = headingLevel;

  if (variant === "index") {
    const coverSrc =
      category.coverImage !== null && cloudName !== undefined
        ? buildCoverImageUrl(category.coverImage, cloudName, "card")
        : null;
    // First non-space character of the name, safe for multi-byte names.
    const placeholderLetter = Array.from(category.name.trim())[0] ?? "";
    const description = category.description?.trim() ?? "";

    return (
      <article
        className={cn(
          "group relative flex h-full min-w-0 flex-col overflow-hidden rounded-card border border-border bg-surface text-start shadow-card motion-lift hover:-translate-y-1 hover:border-border-strong hover:shadow-card-hover motion-reduce:hover:translate-y-0",
          FOCUS_OUTLINE,
        )}
      >
        {/* The box keeps its ratio with or without a cover, so nothing shifts. */}
        <div className="p-card pb-0">
          <div className="relative aspect-16/10 w-full overflow-hidden rounded-control bg-surface-muted">
            {coverSrc !== null ? (
              // The URL is already an optimized Cloudinary delivery URL, so next/image is not needed.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={coverSrc}
                alt={category.name}
                width={640}
                height={360}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="size-full object-cover motion-base group-hover:scale-103 motion-reduce:group-hover:scale-100"
              />
            ) : placeholderLetter !== "" ? (
              <NotebookCover letter={placeholderLetter} />
            ) : null}
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-2 p-card">
          <div className="flex items-start justify-between gap-3">
            <Heading className="min-w-0 break-words text-title-lg text-foreground motion-fast group-hover:text-primary">
              {/* The pseudo-element makes the whole tile clickable while keeping one link. */}
              <Link
                href={getCategoryPath(category.slug)}
                data-card-link
                className="rounded-control after:absolute after:inset-0 focus-visible:outline-none"
              >
                {category.name}
              </Link>
            </Heading>

            <ChevronIcon
              direction="end"
              className="mt-1 size-5 shrink-0 text-subtle-foreground group-hover:text-primary motion-fast"
            />
          </div>

          {description !== "" ? (
            <p className="line-clamp-2 text-body-md text-muted-foreground text-pretty">
              {description}
            </p>
          ) : null}

          <span className="mt-auto pt-2 text-label-md tabular-nums text-subtle-foreground">
            {toPersianDigits(String(category.publishedPostCount))} مقاله
          </span>
        </div>
      </article>
    );
  }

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
      <Heading
        className={`col-start-1 row-start-1 ${headingSize} ${headingTone} motion-fast`}
      >
        {/* The pseudo-element makes the whole tile clickable while keeping one link. */}
        <Link
          href={getCategoryPath(category.slug)}
          data-card-link
          className="rounded-control after:absolute after:inset-0 focus-visible:outline-none"
        >
          {category.name}
        </Link>
      </Heading>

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
