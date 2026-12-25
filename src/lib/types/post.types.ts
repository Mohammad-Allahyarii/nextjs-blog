import type { PostStatus } from "@/src/generated/prisma/enums";

export type PostFieldName =
  | "title"
  | "slug"
  | "excerpt"
  | "content"
  | "coverImage"
  | "categoryId"
  | "tagNames";

export type PostFieldErrors = Partial<Record<PostFieldName, string>>;

export type PostActionState =
  | { status: "idle" }
  | {
      status: "success";
      message: string;
      postId: string;
      postStatus: PostStatus;
      updatedAt: string;
    }
  | { status: "error"; message: string; fieldErrors?: PostFieldErrors };

/** Result of a background draft autosave. Invalid input is skipped silently. */
export type PostAutosaveState =
  | { status: "success"; postId: string; updatedAt: string }
  | { status: "invalid" }
  | { status: "conflict" }
  | { status: "rate-limited" }
  | { status: "error"; message: string };

/** State shown in the editor action bar. Idle renders no text. */
export type PostAutosaveIndicator =
  | { state: "idle" }
  | { state: "saving" }
  | { state: "saved"; savedAt: string }
  | { state: "error" }
  | { state: "conflict" };

export type PostDeleteState =
  | { status: "idle" }
  | { status: "success"; message: string }
  | { status: "error"; message: string };

export type PostListItem = {
  id: string;
  title: string;
  slug: string;
  coverImage: string | null;
  status: PostStatus;
  updatedAt: Date;
  publishedAt: Date | null;
  rejectionReason: string | null;
};

export type PostListResult = {
  items: PostListItem[];
  total: number;
  page: number;
  pageCount: number;
};

export type PostEditorData = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string | null;
  status: PostStatus;
  categoryId: number | null;
  /** Display names of the tags of this post, suggested or not. */
  tags: string[];
  publishedAt: Date | null;
  updatedAt: Date;
  rejectionReason: string | null;
};

export type PostOption = { id: number; name: string };

// Only suggested tags are offered; the editor also shows the ones already on the post.
export type PostFormOptions = { categories: PostOption[]; tags: PostOption[] };
