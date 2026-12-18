import Link from "next/link";

import Badge from "@/src/components/ui/badge";
import {
  getBlogCategoryPath,
  getBlogPostPath,
} from "@/src/lib/constants/blog-routes.constants";
import type { PublicPostListItem } from "@/src/lib/types/public-post.types";
import { buildCoverImageUrl } from "@/src/lib/utils/cloudinary.utils";
import { formatDate } from "@/src/lib/utils/format-date";
import { formatReadingTime } from "@/src/lib/utils/format-reading-time";

type PostCardProps = {
  post: PublicPostListItem;
  /** Needed to build the cover URL; without it the card shows the placeholder. */
  cloudName?: string;
  /** The home page shows the newest post larger, with its topic chip. */
  variant?: "default" | "featured";
  /** Keeps the outline right: h2 under the blog h1, h3 under a home section. */
  headingLevel?: "h2" | "h3";
};

export default function PostCard({
  post,
  cloudName,
  variant = "default",
  headingLevel = "h3",
}: PostCardProps) {
  const coverSrc =
    post.coverImage !== null && cloudName !== undefined
      ? buildCoverImageUrl(post.coverImage, cloudName, "card")
      : null;

  // The featured card is the first and largest image on the home page (likely the LCP element),
  // so it loads immediately with high priority. Other cards stay lazy.
  const isFeatured = variant === "featured";

  const Heading = headingLevel;
  const publishedIso = post.publishedAt.toISOString();

  // First non-space character of the title, safe for multi-byte (emoji) titles.
  const placeholderLetter = Array.from(post.title.trim())[0] ?? "";

  if (variant === "featured") {
    // Below lg the class names match the default variant exactly. Every featured-only class
    // carries the lg: prefix. The lg: border/border-border/p-card classes mirror the Card
    // component; keep them in sync with src/components/ui/card.tsx.
    return (
      <article className="group relative flex h-full flex-col overflow-hidden rounded-card bg-surface shadow-card motion-base hover:shadow-card-hover lg:grid lg:grid-cols-2 lg:gap-8 lg:border lg:border-border lg:p-card">
        {/* The box keeps its ratio with or without a cover, so nothing shifts. */}
        <div className="aspect-video w-full overflow-hidden bg-surface-muted lg:rounded-card">
          {coverSrc !== null ? (
            // The URL is already an optimized Cloudinary delivery URL, so next/image is not needed.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={coverSrc}
              alt={post.title}
              loading={isFeatured ? "eager" : "lazy"}
              decoding={isFeatured ? undefined : "async"}
              fetchPriority={isFeatured ? "high" : undefined}
              referrerPolicy="no-referrer"
              className="size-full object-cover motion-base group-hover:scale-103 lg:rounded-card"
            />
          ) : placeholderLetter !== "" ? (
            <span
              aria-hidden="true"
              className="grid size-full place-items-center text-headline-xl text-muted-foreground"
            >
              {placeholderLetter}
            </span>
          ) : null}
        </div>

        <div className="flex flex-1 flex-col p-6 lg:relative lg:gap-4 lg:p-card lg:shadow-card">
          {post.categoryName !== null && post.categorySlug !== null ? (
            // z-10 keeps the chip above the stretched title link, so both stay
            // reachable without nesting one anchor in the other.
            <Link
              href={getBlogCategoryPath(post.categorySlug)}
              className="relative z-10 mb-4 inline-flex self-start rounded-chip focus-ring lg:mb-0"
            >
              <Badge
                variant="info"
                className="px-3 py-1 lg:px-2.5 lg:py-0.5"
              >
                {post.categoryName}
              </Badge>
            </Link>
          ) : null}

          <Heading className="line-clamp-2 min-h-14 text-headline-sm text-foreground motion-fast group-hover:text-primary group-focus-visible:text-primary lg:text-headline-lg">
            {/* The pseudo-element makes the whole card clickable while keeping one link. */}
            <Link
              href={getBlogPostPath(post.slug)}
              className="after:absolute after:inset-0 focus-ring rounded-control"
            >
              {post.title}
            </Link>
          </Heading>

          {post.excerpt !== null ? (
            <p className="hidden text-body-md text-muted-foreground lg:line-clamp-2">
              {post.excerpt}
            </p>
          ) : null}

          <div className="mt-auto flex flex-wrap items-center gap-x-1.5 pt-4 text-body-sm text-muted-foreground">
            {post.authorName !== null ? (
              <>
                <span
                className="truncate max-w-[10rem]"
                style={{ unicodeBidi: "isolate" }}
              >
                {post.authorName}
              </span>
                <span aria-hidden="true">·</span>
              </>
            ) : null}
            <time dateTime={publishedIso}>{formatDate(publishedIso)}</time>
            <span aria-hidden="true">·</span>
            <span>{formatReadingTime(post.readingTimeMinutes)}</span>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-card bg-surface shadow-card motion-base hover:shadow-card-hover">
      {/* The box keeps its ratio with or without a cover, so nothing shifts. */}
      <div className="aspect-video w-full overflow-hidden bg-surface-muted">
        {coverSrc !== null ? (
          // The URL is already an optimized Cloudinary delivery URL, so next/image is not needed.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={coverSrc}
            alt={post.title}
            loading={isFeatured ? "eager" : "lazy"}
            decoding={isFeatured ? undefined : "async"}
            fetchPriority={isFeatured ? "high" : undefined}
            referrerPolicy="no-referrer"
            className="size-full object-cover motion-base group-hover:scale-103"
          />
        ) : placeholderLetter !== "" ? (
          <span
            aria-hidden="true"
            className="grid size-full place-items-center text-headline-xl text-muted-foreground"
          >
            {placeholderLetter}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-6">
        {post.categoryName !== null && post.categorySlug !== null ? (
          // z-10 keeps the chip above the stretched title link, so both stay
          // reachable without nesting one anchor in the other.
          <Link
            href={getBlogCategoryPath(post.categorySlug)}
            className="relative z-10 mb-4 inline-flex self-start rounded-chip focus-ring"
          >
            <Badge variant="info" className="px-3 py-1">
              {post.categoryName}
            </Badge>
          </Link>
        ) : null}

        <Heading className="line-clamp-2 min-h-14 text-headline-sm text-foreground motion-fast group-hover:text-muted-foreground">
          {/* The pseudo-element makes the whole card clickable while keeping one link. */}
          <Link
            href={getBlogPostPath(post.slug)}
            className="after:absolute after:inset-0 focus-ring rounded-control"
          >
            {post.title}
          </Link>
        </Heading>

        <div className="mt-auto flex flex-wrap items-center gap-x-1.5 pt-4 text-body-sm text-muted-foreground">
          {post.authorName !== null ? (
            <>
              <span
                className="truncate max-w-[10rem]"
                style={{ unicodeBidi: "isolate" }}
              >
                {post.authorName}
              </span>
              <span aria-hidden="true">·</span>
            </>
          ) : null}
          <time dateTime={publishedIso}>{formatDate(publishedIso)}</time>
          <span aria-hidden="true">·</span>
          <span>{formatReadingTime(post.readingTimeMinutes)}</span>
        </div>
      </div>
    </article>
  );
}
