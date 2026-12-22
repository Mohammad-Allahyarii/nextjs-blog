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

// The related section under an article shows at most this many cards.
export const RELATED_POSTS_LIMIT = 3;

// Each ranking step of the related query reads at most this many newest rows.
export const RELATED_POSTS_CANDIDATE_LIMIT = 50;
