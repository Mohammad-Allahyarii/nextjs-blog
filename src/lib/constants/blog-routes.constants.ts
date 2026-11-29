export const BLOG_PATH = "/blog";

export function getBlogPostPath(slug: string): string {
  return `${BLOG_PATH}/${slug}`;
}
