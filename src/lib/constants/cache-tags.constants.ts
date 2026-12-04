// Tags shared by the cached public reads and the actions that invalidate them.
export const PUBLIC_POSTS_CACHE_TAG = "public-posts";
export const PENDING_POSTS_CACHE_TAG = "pending-posts";
export const PENDING_COMMENTS_CACHE_TAG = "pending-comments";

// Pages past this number are read uncached, so arbitrary page numbers cannot
// grow the cache without bound.
export const PUBLIC_POSTS_CACHE_MAX_PAGE = 50;

// The admin overview blocks share one tag: they expire together.
export const ADMIN_STATS_CACHE_TAG = "admin-stats";
