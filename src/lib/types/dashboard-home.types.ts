import type { PostStatus } from "@/src/generated/prisma/enums";

/**
 * The four cards of the home page. `totalPosts` is not a card: it decides
 * between the empty state and the full page.
 */
export type DashboardStats = {
  totalPosts: number;
  published: number;
  pending: number;
  draft: number;
  /** Likes on this user's published posts only. */
  likes: number;
};

/** One row of «آخرین مقالات من»: title, status, update date, edit link. */
export type DashboardPostItem = {
  id: string;
  title: string;
  status: PostStatus;
  updatedAt: Date;
};

/** One row of «نیازمند توجه»: a rejected post and the reason the staff wrote. */
export type DashboardRejectedPostItem = {
  id: string;
  title: string;
  rejectionReason: string | null;
};

/** The five newest rejected posts, plus the fact that more exist. */
export type DashboardRejectedPosts = {
  items: DashboardRejectedPostItem[];
  hasMore: boolean;
};
