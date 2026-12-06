export type CommentAuthorDto = {
  id: string;
  name: string;
  image: string | null;
};

export type CommentReplyTarget = { name: string };

// A comment the viewer may read. `isPending` is only ever true for the
// viewer's own comment that is waiting for approval.
export type VisibleCommentDto = {
  id: number;
  placeholder: false;
  body: string;
  createdAt: string;
  depth: number;
  isPending: boolean;
  author: CommentAuthorDto;
  // Set when the reply sits at the deepest level and its parent is visible.
  replyTo: CommentReplyTarget | null;
  replies: CommentNodeDto[];
};

// A hidden comment that still has a visible reply. It carries no body, author
// or status: those never leave the server.
export type HiddenCommentDto = {
  id: number;
  placeholder: true;
  depth: number;
  replies: CommentNodeDto[];
};

export type CommentNodeDto = VisibleCommentDto | HiddenCommentDto;

export type CommentsPage = {
  comments: CommentNodeDto[];
  // Cursor of the raw top-level query, or null when the last page was reached.
  nextCursor: number | null;
};

export type CommentErrorCode =
  | "unauthenticated"
  | "banned"
  | "validation"
  | "not_found"
  | "invalid_parent"
  | "rate_limited"
  | "generic";

export type CreateCommentResult =
  | { ok: true; status: "APPROVED" | "PENDING" }
  | { ok: false; error: CommentErrorCode };

export type LoadCommentsResult =
  | { ok: true; comments: CommentNodeDto[]; nextCursor: number | null }
  | { ok: false; error: "validation" | "not_found" | "rate_limited" | "generic" };
