export const BLOG_PATH = "/blog";
export const CATEGORIES_PATH = "/categories";
export const SEARCH_PATH = "/search";

export function getBlogPostPath(slug: string): string {
  return `${BLOG_PATH}/${slug}`;
}

// The filter lives in the query string, so the slug must be encoded before it
// reaches the address.
export function getBlogCategoryPath(slug: string): string {
  return `${BLOG_PATH}?category=${encodeURIComponent(slug)}`;
}

/** The page of one category, for example `/categories/react`. */
export function getCategoryPath(slug: string): string {
  return `${CATEGORIES_PATH}/${encodeURIComponent(slug)}`;
}

// A tag key may hold "#" or "+", so it is encoded like a category slug.
export function getBlogTagPath(key: string): string {
  return `${BLOG_PATH}?tag=${encodeURIComponent(key)}`;
}
