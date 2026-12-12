import Link from "next/link";

import { getBlogCategoryPath } from "@/src/lib/constants/blog-routes.constants";
import type { PublicCategory } from "@/src/lib/types/public-category.types";
import { buildCoverImageUrl } from "@/src/lib/utils/cloudinary.utils";

type CategoryCardProps = {
  category: PublicCategory;
  /** Needed to build the cover URL; an empty value falls back to the letter. */
  cloudName: string;
};

export default function CategoryCard({ category, cloudName }: CategoryCardProps) {
  const coverSrc =
    category.coverImage !== null
      ? buildCoverImageUrl(category.coverImage, cloudName, "card")
      : null;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-card border border-border bg-surface shadow-card motion-base hover:border-border-strong hover:shadow-card-hover">
      {/* The box keeps its ratio with or without a cover, so nothing shifts. */}
      <div className="aspect-video w-full overflow-hidden bg-surface-muted">
        {coverSrc !== null ? (
          // The URL is already an optimized Cloudinary delivery URL, so next/image is not needed.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={coverSrc}
            // The name sits next to the cover, so the image says nothing extra.
            alt=""
            loading="lazy"
            decoding="async"
            className="size-full object-cover motion-base group-hover:scale-105"
          />
        ) : (
          <span
            aria-hidden="true"
            className="grid size-full place-items-center text-headline-xl text-muted-foreground"
          >
            {category.name.trim().charAt(0)}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-card">
        <h2 className="text-headline-sm text-foreground">
          {/* The pseudo-element makes the whole card clickable while keeping one link. */}
          <Link
            href={getBlogCategoryPath(category.slug)}
            className="after:absolute after:inset-0 focus-ring motion-fast group-hover:text-primary group-focus-within:text-primary"
          >
            {category.name}
          </Link>
        </h2>

        {category.description !== null ? (
          <p className="line-clamp-2 text-body-sm text-muted-foreground">
            {category.description}
          </p>
        ) : null}

        <p className="mt-auto text-label text-subtle-foreground">
          {category.publishedPostCount} مقاله
        </p>
      </div>
    </article>
  );
}
