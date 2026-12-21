export const PUBLIC_POSTS_PAGE_SIZE = 12;

// A search address longer than this is cut, and a shorter one is no search.
export const SEARCH_QUERY_MAX_LENGTH = 60;
export const SEARCH_QUERY_MIN_LENGTH = 2;

// The search keeps at most this many words; every word must match one post.
export const SEARCH_MAX_WORDS = 5;

// The suggestions of the search dialog and the empty search page stay short, so
// the panel never turns into a second category page.
export const SEARCH_SUGGESTED_TAG_LIMIT = 8;
export const SEARCH_SUGGESTED_CATEGORY_LIMIT = 6;

// The category page shows a short row of suggested tags under the header.
export const CATEGORY_POPULAR_TAGS_LIMIT = 6;
