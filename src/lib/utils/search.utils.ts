import { SEARCH_PATH } from "@/src/lib/constants/blog-routes.constants";
import { SEARCH_QUERY_MIN_LENGTH } from "@/src/lib/constants/public-post.constants";

/** The /search address of one search, with the query encoded for a URL. */
export function getSearchHref(query: string, page = 1): string {
  const encoded = encodeURIComponent(query.trim());

  return page > 1
    ? `${SEARCH_PATH}?q=${encoded}&page=${page}`
    : `${SEARCH_PATH}?q=${encoded}`;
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

/** The event that asks the header search owner to open its dialog. */
export const SITE_SEARCH_OPEN_EVENT = "site-search:open";

/** Open the site search dialog from a control outside the header search. */
export function openSiteSearch(): void {
  if (typeof window === "undefined") return;

  window.dispatchEvent(new Event(SITE_SEARCH_OPEN_EVENT));
}

/** Listen for open requests from controls outside the header search. */
export function subscribeSiteSearchOpen(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  window.addEventListener(SITE_SEARCH_OPEN_EVENT, listener);

  return () => window.removeEventListener(SITE_SEARCH_OPEN_EVENT, listener);
}
