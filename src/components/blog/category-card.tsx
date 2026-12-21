import Link from "next/link";

import NotebookCover from "@/src/components/blog/notebook-cover";
import { getBlogCategoryPath } from "@/src/lib/constants/blog-routes.constants";
import type { PublicCategory } from "@/src/lib/types/public-category.types";
import { buildCoverImageUrl } from "@/src/lib/utils/cloudinary.utils";
import { toPersianDigits } from "@/src/lib/utils/digits.utils";

type CategoryCardProps = {
  category: PublicCategory;
  /** Needed to build the cover URL; an empty value falls back to the letter. */
  cloudName: string;
  /** Keeps the outline right: h2 on the categories page, h3 under a home section. */
  headingLevel?: "h2" | "h3";
};

export default function CategoryCard({
  category,
  cloudName,
  headingLevel = "h2",
}: CategoryCardProps) {
  const Heading = headingLevel;
  const coverSrc =
    category.coverImage !== null
      ? buildCoverImageUrl(category.coverImage, cloudName, "card")
      : null;

  // First non-space character of the name, safe for multi-byte names.
  const placeholderLetter = Array.from(category.name.trim())[0] ?? "";

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-card border border-border bg-surface shadow-card motion-lift hover:-translate-y-1 hover:border-border-strong hover:shadow-card-hover motion-reduce:hover:translate-y-0">
      {/* The box keeps its ratio with or without a cover, so nothing shifts. */}
      <div className="p-card pb-0">
        <div className="relative aspect-16/10 w-full overflow-hidden rounded-control bg-surface-muted">
          {coverSrc !== null ? (
            // The URL is already an optimized Cloudinary delivery URL, so next/image is not needed.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={coverSrc}
              // The name sits next to the cover, so the image says nothing extra.
              alt=""
              loading="lazy"
              decoding="async"
              className="size-full object-cover motion-base group-hover:scale-105 motion-reduce:group-hover:scale-100"
            />
          ) : placeholderLetter !== "" ? (
            <NotebookCover letter={placeholderLetter} />
          ) : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-card">
        <Heading className="text-title-lg text-foreground">
          {/* The pseudo-element makes the whole card clickable while keeping one link. */}
          <Link
            href={getBlogCategoryPath(category.slug)}
            className="rounded-control after:absolute after:inset-0 focus-ring motion-fast group-hover:text-primary group-focus-within:text-primary"
          >
            {category.name}
          </Link>
        </Heading>

        {category.description !== null ? (
          <p className="line-clamp-2 text-body-md text-muted-foreground">
            {category.description}
          </p>
        ) : null}

        <p className="mt-auto text-label-md text-subtle-foreground">
          {toPersianDigits(String(category.publishedPostCount))} مقاله
        </p>
      </div>
    </article>
  );
}
