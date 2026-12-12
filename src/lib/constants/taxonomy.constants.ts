// Shared values for the category and tag screens.
// Imported by both the browser and the server, so it must stay dependency free.

export const TAXONOMY_PAGE_SIZE = 20;
export const TAXONOMY_NAME_MIN_LENGTH = 2;
export const TAXONOMY_NAME_MAX_LENGTH = 40;
export const TAXONOMY_SLUG_MAX_LENGTH = 60;
export const TAG_MERGE_OPTIONS_LIMIT = 500;
export const TAXONOMY_DESCRIPTION_MAX_LENGTH = 200;

// The /blog filter shows one chip per selected category, so the list is fixed.
export const MAX_FILTER_CATEGORIES = 8;
export const FILTER_CATEGORIES_LIMIT_MESSAGE =
  "حداکثر ۸ دسته می‌توانند در فیلتر مقالات نمایش داده شوند.";
