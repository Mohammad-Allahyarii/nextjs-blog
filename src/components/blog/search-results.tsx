import PostCard from "@/src/components/blog/post-card";
import type { PublicPostListItem } from "@/src/lib/types/public-post.types";

type SearchResultsProps = {
  posts: readonly PublicPostListItem[];
  /** The search words to highlight in every card. */
  words: readonly string[];
  cloudName: string | undefined;
};

/** The result rows of the search page: horizontal on desktop, stacked on mobile. */
export default function SearchResults({
  posts,
  words,
  cloudName,
}: SearchResultsProps) {
  return (
    <section aria-label="فهرست نتایج" className="mx-auto w-full max-w-4xl">
      <ul className="flex flex-col gap-grid">
        {posts.map((post) => (
          <li key={post.id}>
            <PostCard
              post={post}
              cloudName={cloudName}
              variant="search"
              headingLevel="h2"
              highlightWords={words}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
