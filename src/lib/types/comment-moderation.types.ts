import type { CommentStatus } from "@/src/generated/prisma/enums";

export type ModerationCommentListItem = {
  id: number;
  body: string;
  status: CommentStatus;
  createdAt: Date;
  deletedAt: Date | null;
  depth: number;
  moderatedAt: Date | null;
  moderatorName: string | null;
  author: {
    id: string;
    name: string;
    image: string | null;
    email: string;
    banned: boolean;
  };
  post: {
    id: number;
    title: string;
    slug: string;
  };
  /** First characters of the parent body, or null for a top-level comment. */
  parentSnippet: string | null;
};

export type ModerationCommentListResult = {
  items: ModerationCommentListItem[];
  total: number;
  page: number;
  pageCount: number;
};

export type ModerateCommentsResult =
  | { ok: true; updated: number; skipped: number }
  | { ok: false; error: "invalid_input" | "rate_limited" | "generic" };

export const initialModerateCommentsResult: ModerateCommentsResult = {
  ok: true,
  updated: 0,
  skipped: 0,
};
