import type { CommentStatus } from "@/src/generated/prisma/enums";
import { COMMENT_MODERATION_PATH } from "@/src/lib/constants/comment-moderation.constants";

export type CommentModerationHrefInput = {
  status?: CommentStatus;
  deleted?: boolean;
  q?: string;
  page?: number;
};

/** Defaults are omitted, so the first page of the queue is the bare path. */
export function getCommentModerationHref({
  status,
  deleted = false,
  q,
  page,
}: CommentModerationHrefInput): string {
  const search = new URLSearchParams();

  // The deleted view has no status filter of its own.
  if (deleted) {
    search.set("deleted", "1");
  } else if (status !== undefined && status !== "PENDING") {
    search.set("status", status);
  }

  if (q) search.set("q", q);
  if (page !== undefined && page > 1) search.set("page", String(page));

  const query = search.toString();
  return query ? `${COMMENT_MODERATION_PATH}?${query}` : COMMENT_MODERATION_PATH;
}
