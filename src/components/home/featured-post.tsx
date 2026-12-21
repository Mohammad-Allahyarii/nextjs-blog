import PostCard from "@/src/components/blog/post-card";
import SectionTitle from "@/src/components/ui/section-title";
import type { PublicPostListItem } from "@/src/lib/types/public-post.types";

export const FEATURED_POST_HEADING_ID = "featured-post-heading";

type FeaturedPostProps = {
  post: PublicPostListItem;
  cloudName: string;
};

export default function FeaturedPost({ post, cloudName }: FeaturedPostProps) {
  return (
    <section
      aria-labelledby={FEATURED_POST_HEADING_ID}
      className="flex flex-col gap-grid"
    >
      <SectionTitle title="نوشته‌ی منتخب" id={FEATURED_POST_HEADING_ID} />
      {/* The section title is the h2, so the card title is an h3. */}
      <PostCard
        post={post}
        cloudName={cloudName}
        variant="featured"
        headingLevel="h3"
      />
    </section>
  );
}
