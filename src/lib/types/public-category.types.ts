// The category data the public pages need. It lives next to the post types, so
// the browser can import it without pulling the "server-only" query module.
export type PublicCategory = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  coverImage: string | null;
  showInFilter: boolean;
  publishedPostCount: number;
};
