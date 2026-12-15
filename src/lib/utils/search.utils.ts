import {
  SEARCH_QUERY_MIN_LENGTH,
} from "@/src/lib/constants/public-post.constants";
import { BLOG_PATH } from "@/src/lib/constants/blog-routes.constants";

/** The /blog address of one search, with the query encoded for a URL. */
export function getBlogSearchHref(query: string): string {
  return `${BLOG_PATH}?q=${encodeURIComponent(query.trim())}`;
}

/** A query shorter than the minimum is not a search; the page ignores it too. */
export function isSearchableQuery(query: string): boolean {
  return query.trim().length >= SEARCH_QUERY_MIN_LENGTH;
}

// Ctrl+K and Cmd+K open the dialog. The key is read from `code`, so the same
// physical key works on a Persian keyboard layout too.
export function isSearchShortcut(event: {
  code: string;
  ctrlKey: boolean;
  metaKey: boolean;
}): boolean {
  return event.code === "KeyK" && (event.ctrlKey || event.metaKey);
}
