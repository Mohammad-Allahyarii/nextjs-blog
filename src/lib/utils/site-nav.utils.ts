import { BLOG_PATH } from "@/src/lib/constants/blog-routes.constants";

/**
 * `exact` means the reader is on the linked page, `parent` means the page sits
 * under the link (an article under /blog), and null means no match.
 */
export type NavActiveState = "exact" | "parent" | null;

export function getNavActiveState(
  pathname: string,
  href: string,
): NavActiveState {
  // The home link must not stay active on every route, so it matches alone.
  if (href === "/") return pathname === "/" ? "exact" : null;

  if (pathname === href) return "exact";

  // The trailing slash keeps /blog from matching a neighbour such as /blogroll.
  if (pathname.startsWith(`${href}/`)) return "parent";

  return null;
}

/**
 * The category the reader filtered the blog list to. The filter lives on /blog
 * only, so an article that carries the query must not light up a category.
 */
export function getActiveCategorySlug(
  pathname: string,
  search: string,
): string | null {
  if (pathname !== BLOG_PATH) return null;

  const slug = new URLSearchParams(search).get("category");
  return slug === null || slug === "" ? null : slug;
}
