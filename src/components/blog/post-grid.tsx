import PostCard from "@/src/components/blog/post-card";
import type { PublicPostListItem } from "@/src/lib/types/public-post.types";

type PostGridProps = {
  posts: PublicPostListItem[];
  /** The Cloudinary cloud name the cards need for their covers. */
  cloudName: string | undefined;
};

export default function PostGrid({ posts, cloudName }: PostGridProps) {
  return (
    <ul className="grid gap-grid md:grid-cols-2 lg:grid-cols-3">
      {posts.map((post) => (
        <li key={post.id}>
          {/* The page h1 sits above, so the cards are h2 here. */}
          <PostCard post={post} cloudName={cloudName} headingLevel="h2" />
        </li>
      ))}
    </ul>
  );
}
