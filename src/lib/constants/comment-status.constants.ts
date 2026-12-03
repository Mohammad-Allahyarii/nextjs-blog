import type { CommentStatus } from "@/src/generated/prisma/enums";

export const COMMENT_STATUS_LABELS: Record<CommentStatus, string> = {
  PENDING: "در انتظار بررسی",
  APPROVED: "تأییدشده",
  REJECTED: "ردشده",
  SPAM: "هرزنامه",
};
