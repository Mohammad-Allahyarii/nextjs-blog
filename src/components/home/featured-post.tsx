import PostCard from "@/src/components/blog/post-card";
import type { PublicPostListItem } from "@/src/lib/types/public-post.types";

type FeaturedPostProps = {
  post: PublicPostListItem;
  cloudName: string
};

export default function FeaturedPost({ post, cloudName }: FeaturedPostProps) {
  return (
    <section>
      <PostCard post={post} cloudName={cloudName} variant="featured" headingLevel="h2" />
    </section>
  );
}
