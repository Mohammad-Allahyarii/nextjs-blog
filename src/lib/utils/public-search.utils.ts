import { SEARCH_MAX_WORDS } from "@/src/lib/constants/public-post.constants";

/** The filter that one blog address asks for. */
export type PublicPostListFilter =
  | { kind: "search"; query: string }
  | { kind: "tag"; key: string }
  | { kind: "category"; key: string }
  | { kind: "all" };

/**
 * Reads the filter of an address. A search wins over a tag, and a tag wins over
 * a category, so only one filter is ever applied to the list.
 */
export function resolvePublicPostListFilter(params: {
  q?: string | undefined;
  tag?: string | undefined;
  category?: string | undefined;
}): PublicPostListFilter {
  if (params.q !== undefined) return { kind: "search", query: params.q };
  if (params.tag !== undefined) return { kind: "tag", key: params.tag };
  if (params.category !== undefined) {
    return { kind: "category", key: params.category };
  }

  return { kind: "all" };
}

/**
 * The words of one search. The query is already trimmed and limited, so this
 * only splits it and keeps the first words; normalization runs in the database.
 */
export function getSearchWords(query: string): string[] {
  return query
    .split(/\s+/u)
    .filter((word) => word !== "")
    .slice(0, SEARCH_MAX_WORDS);
}
