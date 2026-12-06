import type { AuditAction } from "@/src/lib/constants/audit.constants";
import { RATE_LIMITED_MESSAGE } from "@/src/lib/constants/rate-limit.constants";
import type { CommentModerationAction } from "@/src/lib/validations/comment-moderation.schema";

export const COMMENT_MODERATION_PATH = "/dashboard/admin/comments";

export const COMMENT_MODERATION_REASON_MAX = 500;

export const COMMENT_MODERATION_MESSAGES = {
  invalidInput: "درخواست معتبر نیست. صفحه را دوباره باز کنید.",
  genericError: "تغییر وضعیت دیدگاه‌ها انجام نشد. لطفاً دوباره تلاش کنید.",
  rateLimited: RATE_LIMITED_MESSAGE,
  approved: "دیدگاه تأیید شد.",
  rejected: "دیدگاه رد شد.",
  spammed: "دیدگاه به‌عنوان هرزنامه علامت خورد.",
  deleted: "دیدگاه حذف شد.",
} as const;

/** Audit action recorded for each moderation action. */
export const COMMENT_MODERATION_AUDIT_ACTIONS = {
  approve: "comment:approve",
  reject: "comment:reject",
  spam: "comment:spam",
  delete: "comment:delete",
} as const satisfies Record<CommentModerationAction, AuditAction>;
