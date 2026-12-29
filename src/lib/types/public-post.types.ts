export type PublicPostListItem = {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  coverImage: string | null;
  publishedAt: Date;
  authorName: string | null;
  authorImage: string | null;
  categoryName: string | null;
  categorySlug: string | null;
  readingTimeMinutes: number;
};

// The most-liked list on the home page: only the fields its rows render.
export type PublicMostLikedPost = {
  id: number;
  title: string;
  slug: string;
  coverImage: string | null;
  authorName: string | null;
  authorImage: string | null;
  categoryName: string | null;
  likeCount: number;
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
