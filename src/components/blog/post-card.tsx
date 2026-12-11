import Link from "next/link";

import PostMeta from "@/src/components/blog/post-meta";
import Badge from "@/src/components/ui/badge";
import Card from "@/src/components/ui/card";
import { getBlogPostPath } from "@/src/lib/constants/blog-routes.constants";
import type { PublicPostListItem } from "@/src/lib/types/public-post.types";
import { buildCoverImageUrl } from "@/src/lib/utils/cloudinary.utils";
import { formatDate } from "@/src/lib/utils/format-date";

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

  if (variant === "featured") {
    return (
      <Card className="motion-base hover:shadow-card-hover grid grid-cols-2 gap-8">
        <div className="aspect-video">
          {coverSrc !== null ? (
            // The URL is already an optimized Cloudinary delivery URL, so next/image is not needed.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={coverSrc}
              alt={post.title}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="size-full object-cover motion-base group-hover:scale-105 rounded-card"
            />
          ) : null}
        </div>
        <div className="relative flex h-full flex-col gap-4 p-card shadow-card">
          {post.categoryName !== null ? (
            <Badge variant="info" className="self-start">
              {post.categoryName}
            </Badge>
          ) : null}

          <h2 className="line-clamp-2 text-headline-lg text-foreground">
            {/* The pseudo-element makes the whole card clickable while keeping one link. */}
            <Link
              href={getBlogPostPath(post.slug)}
              className="after:absolute after:inset-0 focus-ring rounded-control hover:text-primary"
            >
              {post.title}
            </Link>
          </h2>

          {post.excerpt !== null ? (
            <p className="line-clamp-2 text-body-md text-muted-foreground">
              {post.excerpt}
            </p>
          ) : null}

          <PostMeta
            authorName={post.authorName}
            categoryName={post.categoryName}
            publishedAt={post.publishedAt}
          />
        </div>
      </Card>
    );
  }

  const Heading = headingLevel;
  const publishedIso = post.publishedAt.toISOString();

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
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="size-full object-cover motion-base group-hover:scale-105"
          />
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-6">
        {post.categoryName !== null ? (
          // TODO(logic): link to category page
          <Badge variant="info" className="mb-4 self-start px-3 py-1">
            {post.categoryName}
          </Badge>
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

        <div className="mt-4 flex flex-wrap items-center gap-x-1.5 pt-2 text-body-sm text-muted-foreground">
          {post.authorName !== null ? (
            <>
              <span>{post.authorName}</span>
              <span aria-hidden="true">·</span>
            </>
          ) : null}
          <time dateTime={publishedIso}>{formatDate(publishedIso)}</time>
          {/* TODO(logic): reading time from a stored field */}
        </div>
      </div>
    </article>
  );
}
