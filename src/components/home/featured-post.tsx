import PostCard from "@/src/components/blog/post-card";
import type { PublicPostListItem } from "@/src/lib/types/public-post.types";

type FeaturedPostProps = {
  post: PublicPostListItem;
};

export default function FeaturedPost({ post }: FeaturedPostProps) {
  return (
    <section>
      <PostCard post={post} variant="featured" headingLevel="h2" />
    </section>
  );
}
