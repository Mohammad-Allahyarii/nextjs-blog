import Link from "next/link";

import NotebookCover from "@/src/components/blog/notebook-cover";
import Badge from "@/src/components/ui/badge";
import {
  getBlogPostPath,
  getCategoryPath,
} from "@/src/lib/constants/blog-routes.constants";
import type { PublicPostListItem } from "@/src/lib/types/public-post.types";
import { buildCoverImageUrl } from "@/src/lib/utils/cloudinary.utils";
import { formatDate } from "@/src/lib/utils/format-date";
import { formatReadingTime } from "@/src/lib/utils/format-reading-time";
import { splitSearchHighlights } from "@/src/lib/utils/search-highlight.utils";
import { cn } from "@/src/lib/utils/ui.utils";

type PostCardProps = {
  post: PublicPostListItem;
  /** Needed to build the cover URL; without it the card shows the placeholder. */
  cloudName?: string;
  /**
   * `featured` is the large home card, `search` is the horizontal search
   * result row.
   */
  variant?: "default" | "featured" | "search";
  /** Keeps the outline right: h2 under the blog h1, h3 under a home section. */
  headingLevel?: "h2" | "h3";
  /** Search words to highlight in the title and the excerpt of the search row. */
  highlightWords?: readonly string[];
};

const CARD_FOCUS =
  "has-[[data-card-link]:focus-visible]:outline-2 has-[[data-card-link]:focus-visible]:outline-offset-2 has-[[data-card-link]:focus-visible]:outline-primary";

function CategoryChip({ post }: { post: PublicPostListItem }) {
  if (post.categoryName === null || post.categorySlug === null) {
    return null;
  }

  return (
    <Link
      href={getCategoryPath(post.categorySlug)}
      className="inline-flex self-start rounded-chip focus-ring"
    >
      <Badge variant="info">{post.categoryName}</Badge>
    </Link>
  );
}

function HighlightedText({
  text,
  words,
}: {
  text: string;
  words: readonly string[];
}) {
  return (
    <>
      {splitSearchHighlights(text, words).map((segment, index) =>
        segment.highlighted ? (
          <mark
            key={index}
            className="rounded-sm bg-primary-soft px-1 text-primary-soft-foreground"
          >
            {segment.text}
          </mark>
        ) : (
          segment.text
        ),
      )}
    </>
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
      <span className="ms-auto inline-flex items-center gap-2 text-label-md">
        <time dateTime={publishedIso}>{formatDate(publishedIso)}</time>
        <span aria-hidden="true">·</span>
        <span>{formatReadingTime(post.readingTimeMinutes)}</span>
      </span>
    </div>
  );
}

function SearchMeta({ post }: { post: PublicPostListItem }) {
  const publishedIso = post.publishedAt.toISOString();

  return (
    <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-border pt-3 text-body-sm text-subtle-foreground sm:justify-start sm:border-t-0 sm:pt-1">
      {post.authorName !== null ? (
        <>
          <span
            className="max-w-40 truncate text-label-md text-foreground"
            style={{ unicodeBidi: "isolate" }}
          >
            {post.authorName}
          </span>
          <span aria-hidden="true" className="hidden sm:inline">
            ·
          </span>
        </>
      ) : null}
      <span className="inline-flex items-center gap-2 text-label-md">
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
  highlightWords = [],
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

  if (variant === "search") {
    return (
      <article
        className={cn(
          "group relative flex h-full flex-col gap-4 overflow-hidden rounded-card border border-border bg-surface p-card shadow-card motion-lift hover:-translate-y-1 hover:border-border-strong hover:shadow-card-hover motion-reduce:hover:translate-y-0 sm:grid sm:grid-cols-12 sm:items-center sm:gap-grid",
          CARD_FOCUS,
        )}
      >
        <div className="relative aspect-16/10 w-full overflow-hidden rounded-control bg-surface-muted sm:col-span-4">
          {coverSrc !== null ? (
            // The URL is already an optimized Cloudinary delivery URL, so next/image is not needed.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={coverSrc}
              alt={post.title}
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

        <div className="flex min-w-0 flex-1 flex-col gap-2 sm:col-span-8">
          <CategoryChip post={post} />

          <Heading className="text-title-lg text-foreground motion-fast group-hover:text-primary md:text-headline-md">
            {/* The pseudo-element makes the whole card clickable while keeping one link. */}
            <Link
              href={getBlogPostPath(post.slug)}
              data-card-link
              className="rounded-control after:absolute after:inset-0 focus-visible:outline-none"
            >
              <HighlightedText text={post.title} words={highlightWords} />
            </Link>
          </Heading>

          {excerpt !== "" ? (
            <p className="text-body-md text-muted-foreground text-pretty">
              <HighlightedText text={excerpt} words={highlightWords} />
            </p>
          ) : null}

          <SearchMeta post={post} />
        </div>
      </article>
    );
  }

  if (variant === "featured") {
    // On small screens the cover sits above the text like the grid card. From
    // lg the cover takes the end column and the text takes the start column.
    return (
      <article
        className={cn(
          "group relative flex h-full flex-col overflow-hidden rounded-card border border-border bg-surface shadow-card motion-lift hover:-translate-y-1 hover:border-border-strong hover:shadow-card-hover motion-reduce:hover:translate-y-0 lg:grid lg:grid-cols-12",
          CARD_FOCUS,
        )}
      >
        {/* 16:9 below lg; from lg the cover stretches with the card row and crops at the sides. */}
        <div className="relative aspect-video w-full overflow-hidden bg-surface-muted lg:order-2 lg:col-span-5 lg:aspect-auto lg:self-stretch">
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
