import type { PostStatus } from "@/src/generated/prisma/enums";

export type StaffPostListItem = {
  id: number;
  title: string;
  slug: string;
  status: PostStatus;
  updatedAt: Date;
  authorName: string;
  authorImage: string | null;
};

export type StaffPostListResult = {
  items: StaffPostListItem[];
  total: number;
  page: number;
  pageCount: number;
};

export type StaffPostDetail = {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  coverImage: string | null;
  status: PostStatus;
  rejectionReason: string | null;
  publishedAt: Date | null;
  reviewedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  authorId: string;
  authorName: string;
  authorImage: string | null;
  reviewerName: string | null;
  categoryName: string | null;
  tags: readonly { id: number; name: string }[];
};

export type PostReviewState =
  | { status: "idle" }
  | { status: "success"; message: string }
  | { status: "error"; message: string; fieldErrors?: { reason?: string[] } };

export const initialPostReviewState: PostReviewState = { status: "idle" };

export type FeaturedPostState =
  | { status: "idle" }
  | { status: "success"; message: string }
  | { status: "error"; message: string };

export const initialFeaturedPostState: FeaturedPostState = { status: "idle" };
