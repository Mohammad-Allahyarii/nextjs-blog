// The tag data the blog filter needs. It lives outside the query module, so a
// page and the browser can import it without the "server-only" marker.
export type PublicTag = {
  id: number;
  name: string;
  /** The current key of the tag; a published post links to it. */
  slug: string;
  /** Older keys that still point at this tag. */
  aliasKeys: string[];
  /** Only a suggested tag is offered by the search dialog. */
  isSuggested: boolean;
  /** The count of the published posts of this tag. */
  publishedPostCount: number;
};
