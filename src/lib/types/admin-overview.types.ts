import type {
  CommentStatus,
  PostStatus,
} from "@/src/generated/prisma/enums";
import type { AuditLogListItem } from "@/src/lib/types/audit-log.types";

export type PostsStats = {
  /** Every status is present; a status without rows is a zero. */
  byStatus: Record<PostStatus, number>;
  publishedLast30Days: number;
};

export type CommentsStats = {
  /** Soft-deleted comments are not counted in any status. */
  byStatus: Record<CommentStatus, number>;
  last7Days: number;
};

export type DailySignupPoint = {
  /** A Tehran calendar day, YYYY-MM-DD. */
  day: string;
  count: number;
};

export type UsersStats = {
  total: number;
  /** Only a ban that is still in effect counts as banned. */
  banned: number;
  last7Days: number;
  last30Days: number;
  /** The last 30 Tehran days, oldest first, empty days filled with zero. */
  dailySignups: DailySignupPoint[];
};

/** A block is null when the viewer may not read it. */
export type AdminOverview = {
  posts: PostsStats | null;
  comments: CommentsStats | null;
  users: UsersStats | null;
  recentAudit: AuditLogListItem[] | null;
};
