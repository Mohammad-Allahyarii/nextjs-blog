export type PublicPostListItem = {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  coverImage: string | null;
  publishedAt: Date;
  authorName: string | null;
  categoryName: string | null;
  categorySlug: string | null;
  readingTimeMinutes: number;
};

export type PublicPostDetail = PublicPostListItem & {
  content: string;
  updatedAt: Date;
  /** `slug` is the stored key that the tag filter links to. */
  tags: readonly { id: number; name: string; slug: string }[];
};

// Mirrors PostListResult: `pageCount` is the real field of the existing list result.
export type PublicPostListResult = {
  items: PublicPostListItem[];
  total: number;
  page: number;
  pageCount: number;
};
