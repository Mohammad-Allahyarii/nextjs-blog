import type { PostStatus } from "@/src/generated/prisma/enums";

export const POST_STATUS_LABELS: Record<PostStatus, string> = {
  DRAFT: "پیش‌نویس",
  PENDING: "در انتظار بررسی",
  PUBLISHED: "منتشرشده",
  REJECTED: "ردشده",
  ARCHIVED: "بایگانی‌شده",
};
