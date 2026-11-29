import Link from "next/link";

import PostMeta from "@/src/components/blog/post-meta";
import Card from "@/src/components/ui/card";
import { getBlogPostPath } from "@/src/lib/constants/blog-routes.constants";
import type { PublicPostListItem } from "@/src/lib/types/public-post.types";

type PostCardProps = {
  post: PublicPostListItem;
};

export default function PostCard({ post }: PostCardProps) {
  return (
    <Card className="relative flex h-full flex-col gap-2 motion-base hover:shadow-card-hover">
      <h2 className="text-headline-sm text-foreground">
        {/* The pseudo-element makes the whole card clickable while keeping one link. */}
        <Link
          href={getBlogPostPath(post.slug)}
          className="after:absolute after:inset-0 hover:text-primary focus-ring rounded-control"
        >
          {post.title}
        </Link>
      </h2>

      {post.excerpt !== null ? (
        <p className="line-clamp-3 text-body-sm text-muted-foreground">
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
