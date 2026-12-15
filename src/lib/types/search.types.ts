// The two lists the search dialog and the empty search page offer. They live
// outside the query modules, so a client component can import them.

export type SearchTagSuggestion = {
  name: string;
  /** The current tag key, which the /blog tag filter accepts. */
  slug: string;
};

export type SearchCategorySuggestion = {
  name: string;
  slug: string;
  publishedPostCount: number;
};
