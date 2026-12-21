import Link from "next/link";

import NotebookCover from "@/src/components/blog/notebook-cover";
import Badge from "@/src/components/ui/badge";
import {
  getBlogCategoryPath,
  getBlogPostPath,
} from "@/src/lib/constants/blog-routes.constants";
import type { PublicPostListItem } from "@/src/lib/types/public-post.types";
import { buildCoverImageUrl } from "@/src/lib/utils/cloudinary.utils";
import { formatDate } from "@/src/lib/utils/format-date";
import { formatReadingTime } from "@/src/lib/utils/format-reading-time";
import { cn } from "@/src/lib/utils/ui.utils";

type PostCardProps = {
  post: PublicPostListItem;
  /** Needed to build the cover URL; without it the card shows the placeholder. */
  cloudName?: string;
  /** The home page shows the newest post larger, with its topic chip. */
  variant?: "default" | "featured";
  /** Keeps the outline right: h2 under the blog h1, h3 under a home section. */
  headingLevel?: "h2" | "h3";
};

const CARD_FOCUS =
  "has-[[data-card-link]:focus-visible]:outline-2 has-[[data-card-link]:focus-visible]:outline-offset-2 has-[[data-card-link]:focus-visible]:outline-primary";

function CategoryChip({ post }: { post: PublicPostListItem }) {
  if (post.categoryName === null || post.categorySlug === null) {
    return null;
  }

  return (
    <Link
      href={getBlogCategoryPath(post.categorySlug)}
      className="inline-flex self-start rounded-chip focus-ring"
    >
      <Badge variant="info" className="px-3 py-1">
        {post.categoryName}
      </Badge>
    </Link>
  );
}

function PostMeta({
  post,
  className,
}: {
  post: PublicPostListItem;
  className?: string;
}) {
  const publishedIso = post.publishedAt.toISOString();

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-border pt-4 text-body-sm text-subtle-foreground",
        className,
      )}
    >
      {post.authorName !== null ? (
        <span
          className="max-w-40 truncate text-label-md text-foreground"
          style={{ unicodeBidi: "isolate" }}
        >
          {post.authorName}
        </span>
      ) : null}
      <span className="ms-auto inline-flex items-center gap-2 tabular-nums">
        <time dateTime={publishedIso}>{formatDate(publishedIso)}</time>
        <span aria-hidden="true">·</span>
        <span>{formatReadingTime(post.readingTimeMinutes)}</span>
      </span>
    </div>
  );
}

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

  // First non-space character of the title, safe for multi-byte (emoji) titles.
  const placeholderLetter = Array.from(post.title.trim())[0] ?? "";

  // Trimmed excerpt used by the default variant; empty means "no excerpt to show".
  const excerpt = post.excerpt?.trim() ?? "";

  if (variant === "featured") {
    // On small screens the cover sits above the text like the grid card. From
    // lg the cover takes the end column and the text takes the start column.
    return (
      <article
        className={cn(
          "group relative flex h-full flex-col overflow-hidden rounded-card border border-border bg-surface shadow-card motion-lift hover:shadow-card-hover lg:grid lg:grid-cols-12",
          CARD_FOCUS,
        )}
      >
        {/* Always 16:9, like the cover URL, so the image is never cropped by the card height. */}
        <div className="relative aspect-video w-full overflow-hidden bg-surface-muted lg:order-2 lg:col-span-5 lg:self-center">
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
              className="size-full object-cover motion-base group-hover:scale-103 motion-reduce:group-hover:scale-100"
            />
          ) : placeholderLetter !== "" ? (
            <NotebookCover
              letter={placeholderLetter}
              className="rounded-none border-0"
            />
          ) : null}
        </div>

        <div className="flex flex-1 flex-col gap-4 p-card lg:order-1 lg:col-span-7 lg:p-featured">
          <CategoryChip post={post} />

          <Heading className="line-clamp-2 text-title-lg text-foreground motion-fast group-hover:text-primary group-focus-visible:text-primary md:text-headline-md">
            {/* The pseudo-element makes the whole card clickable while keeping one link. */}
            <Link
              href={getBlogPostPath(post.slug)}
              data-card-link
              className="rounded-control after:absolute after:inset-0 focus-visible:outline-none"
            >
              {post.title}
            </Link>
          </Heading>

          {excerpt !== "" ? (
            <p className="line-clamp-2 text-body-md text-muted-foreground">
              {excerpt}
            </p>
          ) : null}

          <PostMeta post={post} className="mt-auto" />
        </div>
      </article>
    );
  }

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-card border border-border bg-surface p-card shadow-card motion-lift hover:-translate-y-1 hover:border-border-strong hover:shadow-card-hover motion-reduce:hover:translate-y-0",
        CARD_FOCUS,
      )}
    >
      {/* The box keeps its ratio with or without a cover, so nothing shifts. */}
      <div className="relative aspect-16/10 w-full overflow-hidden rounded-control bg-surface-muted">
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
            className="size-full object-cover motion-base group-hover:scale-103 motion-reduce:group-hover:scale-100"
          />
        ) : placeholderLetter !== "" ? (
          <NotebookCover letter={placeholderLetter} />
        ) : null}
      </div>

      <div className="flex flex-1 flex-col pt-4">
        <CategoryChip post={post} />

        <Heading className="mt-3 line-clamp-2 text-title-lg text-foreground motion-fast group-hover:text-primary">
          {/* The pseudo-element makes the whole card clickable while keeping one link. */}
          <Link
            href={getBlogPostPath(post.slug)}
            data-card-link
            className="rounded-control after:absolute after:inset-0 focus-visible:outline-none"
          >
            {post.title}
          </Link>
        </Heading>

        {excerpt !== "" ? (
          <p className="mt-2 mb-4 line-clamp-2 text-body-md text-muted-foreground">
            {excerpt}
          </p>
        ) : null}

        <PostMeta post={post} className="mt-auto" />
      </div>
    </article>
  );
}
