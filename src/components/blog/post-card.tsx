import Link from "next/link";

import PostMeta from "@/src/components/blog/post-meta";
import Badge from "@/src/components/ui/badge";
import Card from "@/src/components/ui/card";
import { getBlogPostPath } from "@/src/lib/constants/blog-routes.constants";
import type { PublicPostListItem } from "@/src/lib/types/public-post.types";
import { cn } from "@/src/lib/utils/ui.utils";

type PostCardProps = {
  post: PublicPostListItem;
  /** The home page shows the newest post larger, with its topic chip. */
  variant?: "default" | "featured";
};

export default function PostCard({
  post,
  variant = "default",
}: PostCardProps) {
  const featured = variant === "featured";

  return (
    <Card
      className={cn(
        "relative flex h-full flex-col gap-2 motion-base hover:shadow-card-hover",
        featured && "gap-4 p-card shadow-card md:p-featured",
      )}
    >
      {featured && post.categoryName !== null ? (
        <Badge variant="info" className="self-start">
          {post.categoryName}
        </Badge>
      ) : null}

      <h2
        className={cn(
          "text-headline-sm text-foreground",
          featured && "text-headline-lg",
        )}
      >
        {/* The pseudo-element makes the whole card clickable while keeping one link. */}
        <Link
          href={getBlogPostPath(post.slug)}
          className="after:absolute after:inset-0 hover:text-primary focus-ring rounded-control"
        >
          {post.title}
        </Link>
      </h2>

      {post.excerpt !== null ? (
        <p
          className={cn(
            "line-clamp-3 text-body-sm text-muted-foreground",
            featured && "line-clamp-2 text-body-md",
          )}
        >
          {post.excerpt}
        </p>
      ) : null}

      <PostMeta
        authorName={post.authorName}
        categoryName={post.categoryName}
        publishedAt={post.publishedAt}
      />
    </Card>
  );
}
