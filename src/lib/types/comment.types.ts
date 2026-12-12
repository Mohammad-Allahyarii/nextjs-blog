export type CommentAuthorDto = {
  id: string;
  name: string;
  image: string | null;
};

// The comment a reply answers. The id is sent so the UI can point at it later;
// the name is only sent when that parent is visible to this viewer.
export type CommentReplyTarget = { commentId: number; name: string };

// A reply inside a thread. The thread is flat, so a reply carries no children
// of its own: its own replies are siblings in the same list.
export type VisibleCommentReplyDto = {
  id: number;
  placeholder: false;
  body: string;
  createdAt: string;
  isPending: boolean;
  author: CommentAuthorDto;
  // Computed on the server from the viewer id and the moderation permission.
  canDelete: boolean;
  // Null for a top-level reply or when the parent is hidden from this viewer.
  replyTo: CommentReplyTarget | null;
};

// A hidden comment that still has a visible reply. It carries no body, author
// or status: those never leave the server.
export type HiddenCommentReplyDto = {
  id: number;
  placeholder: true;
};

export type CommentReplyDto = VisibleCommentReplyDto | HiddenCommentReplyDto;

// A comment the viewer may read. `isPending` is only ever true for the
// viewer's own comment that is waiting for approval.
export type VisibleCommentDto = {
  id: number;
  placeholder: false;
  body: string;
  createdAt: string;
  isPending: boolean;
  author: CommentAuthorDto;
  canDelete: boolean;
  // Every descendant of this root, oldest first, at any depth.
  replies: CommentReplyDto[];
};

export type HiddenCommentDto = {
  id: number;
  placeholder: true;
  replies: CommentReplyDto[];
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

// The write answers with the whole thread it touched, computed for the viewer,
// so the list can patch one thread instead of re-reading the page.
export type CreateCommentResult =
  | {
      ok: true;
      status: "APPROVED" | "PENDING";
      commentId: number;
      thread: CommentNodeDto | null;
    }
  | { ok: false; error: CommentErrorCode };

export type LoadCommentsResult =
  | { ok: true; comments: CommentNodeDto[]; nextCursor: number | null }
  | { ok: false; error: "validation" | "not_found" | "rate_limited" | "generic" };

// A delete never answers "unauthenticated": the permission guard redirects
// instead, so the browser only ever sees these codes.
export type DeleteCommentErrorCode =
  | "banned"
  | "validation"
  | "not_found"
  | "rate_limited"
  | "generic";

// `rootId` is the thread to remove when `thread` is null, because a deleted
// comment with no visible reply leaves nothing to show.
export type DeleteCommentResult =
  | { ok: true; rootId: number; thread: CommentNodeDto | null }
  | { ok: false; error: DeleteCommentErrorCode };
