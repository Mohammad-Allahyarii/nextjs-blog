import type { PostStatus } from "@/src/generated/prisma/enums";
import { POSTS_PATH } from "@/src/lib/constants/post-routes.constants";
import { STAFF_POSTS_PATH } from "@/src/lib/constants/staff-post-routes.constants";

export type PostListHrefInput = {
  status?: PostStatus;
  q?: string;
};

// Empty values are omitted, so the unfiltered list is the bare path. A filter
// change always starts from the first page, so `page` is never written.
function buildPostListHref(
  path: string,
  { status, q }: PostListHrefInput,
): string {
  const search = new URLSearchParams();

  if (q) search.set("q", q);
  if (status) search.set("status", status);

  const query = search.toString();
  return query ? `${path}?${query}` : path;
}

export function getStaffPostsHref(input: PostListHrefInput): string {
  return buildPostListHref(STAFF_POSTS_PATH, input);
}

export function getPostsHref(input: PostListHrefInput): string {
  return buildPostListHref(POSTS_PATH, input);
}
