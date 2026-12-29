import BlogSearchBox from "@/src/components/blog/blog-search-box";

/**
 * Hero search: the shared ruled search field in its `hero` variant. It submits
 * a plain GET form to /search, so it lands on /search?q=… .
 */
export default function HomeSearch() {
  return <BlogSearchBox variant="hero" />;
}
