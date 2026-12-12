export const BLOG_PATH = "/blog";

export function getBlogPostPath(slug: string): string {
  return `${BLOG_PATH}/${slug}`;
}

// The filter lives in the query string, so the slug must be encoded before it
// reaches the address.
export function getBlogCategoryPath(slug: string): string {
  return `${BLOG_PATH}?category=${encodeURIComponent(slug)}`;
}
