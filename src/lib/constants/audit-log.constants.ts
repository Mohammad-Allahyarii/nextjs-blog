// Persian labels for the audit log screens.
// Dependency free: the schema, the data layer and the components all import it.

import {
  AUDIT_ACTIONS,
  AUDIT_TARGET_TYPES,
  type AuditAction,
  type AuditTargetType,
} from "@/src/lib/constants/audit.constants";
import { COMMENT_STATUS_LABELS } from "@/src/lib/constants/comment-status.constants";
import { POST_STATUS_LABELS } from "@/src/lib/constants/post-status.constants";
import { BAN_DURATION_OPTIONS } from "@/src/lib/constants/user-management.constants";

export const AUDIT_LOG_PATH = "/dashboard/admin/audit-log";

// The settings table has one row, so its audit target has a fixed display name.
export const AUDIT_SETTINGS_TARGET_NAME = "تنظیمات سایت";

// A meta key this build does not know still renders with a generic label.
export const AUDIT_META_UNKNOWN_KEY_LABEL = "جزئیات نامشخص";

export const AUDIT_META_KEY_LABELS: Record<string, string> = {
  slug: "نشانه‌ی آدرس",
  status: "وضعیت",
  fromStatus: "وضعیت قبلی",
  toStatus: "وضعیت جدید",
  previousStatus: "وضعیت قبلی",
  title: "عنوان",
  name: "نام",
  sourceName: "نام برچسب مبدأ",
  sourceSlug: "نشانه‌ی آدرس برچسب مبدأ",
  reason: "دلیل",
  permanent: "بن دائمی",
  durationSeconds: "مدت بن",
  from: "از",
  to: "به",
  before: "مقدار قبلی",
  after: "مقدار جدید",
  targetId: "شناسه‌ی مقصد",
  postId: "شناسه‌ی مقاله",
  movedPosts: "مقاله‌های منتقل‌شده",
  requirePostApproval: "تأیید مقاله",
  requireCommentApproval: "تأیید نظر",
  featuredPostId: "مقاله‌ی ویژه",
  showInFilter: "نمایش در فیلتر",
  hasCover: "دارای تصویر",
  isSuggested: "برچسب پیشنهادی",
};

export function isKnownAuditMetaKey(key: string): boolean {
  return Object.prototype.hasOwnProperty.call(AUDIT_META_KEY_LABELS, key);
}

/** Persian label of a meta key; an unknown key gets the generic label. */
export function getAuditMetaKeyLabel(key: string): string {
  return isKnownAuditMetaKey(key)
    ? AUDIT_META_KEY_LABELS[key]
    : AUDIT_META_UNKNOWN_KEY_LABEL;
}

/** Persian label of a stored post or comment status, or null if unknown. */
export function getAuditStatusLabel(value: string): string | null {
  if (Object.prototype.hasOwnProperty.call(POST_STATUS_LABELS, value)) {
    return POST_STATUS_LABELS[value as keyof typeof POST_STATUS_LABELS];
  }
  if (Object.prototype.hasOwnProperty.call(COMMENT_STATUS_LABELS, value)) {
    return COMMENT_STATUS_LABELS[value as keyof typeof COMMENT_STATUS_LABELS];
  }
  return null;
}

/** Persian label of a ban duration in seconds, or null if unknown. */
export function getAuditDurationLabel(seconds: number): string | null {
  return (
    BAN_DURATION_OPTIONS.find(
      (option) => option.value !== "permanent" && option.value === String(seconds),
    )?.label ?? null
  );
}

// A row is written as plain strings, so a label lookup gets a fallback instead
// of an empty cell when a row holds a value this build does not know.
export const AUDIT_ACTION_LABELS: Record<AuditAction, string> = {
  "post:create": "ایجاد مقاله",
  "post:update": "ویرایش مقاله",
  "post:delete": "حذف مقاله",
  "post:approve": "تأیید مقاله",
  "post:reject": "رد مقاله",
  "post:takedown": "برداشتن مقاله",
  "comment:approve": "تأیید نظر",
  "comment:reject": "رد نظر",
  "comment:spam": "نشانه‌گذاری هرزنامه",
  "comment:delete": "حذف نظر",
  "category:create": "ایجاد دسته",
  "category:update": "ویرایش دسته",
  "category:delete": "حذف دسته",
  "tag:create": "ایجاد برچسب",
  "tag:update": "ویرایش برچسب",
  "tag:delete": "حذف برچسب",
  "tag:merge": "ادغام برچسب",
  "user:ban": "بن کاربر",
  "user:unban": "رفع بن کاربر",
  "user:set-role": "تغییر نقش کاربر",
  "user:revoke-sessions": "پایان نشست کاربر",
  "settings:update": "به‌روزرسانی تنظیمات",
};

export const AUDIT_TARGET_TYPE_LABELS: Record<AuditTargetType, string> = {
  post: "مقاله",
  comment: "نظر",
  user: "کاربر",
  category: "دسته",
  tag: "برچسب",
  settings: "تنظیمات",
};

// One config map for ALL existing actions: label, icon, tone.
// Typed as a Record over the action union so a missing action fails the type check.
export const AUDIT_ACTION_CONFIG: Record<AuditAction, { label: string; icon: string; tone: "primary-soft" | "neutral" | "danger-soft" }> = {
  // Own posts
  "post:create": { label: "ایجاد مقاله", icon: "plus", tone: "primary-soft" },
  "post:update": { label: "ویرایش مقاله", icon: "edit", tone: "neutral" },
  "post:delete": { label: "حذف مقاله", icon: "trash", tone: "danger-soft" },
  // Staff review
  "post:approve": { label: "تأیید مقاله", icon: "check_circle", tone: "primary-soft" },
  "post:reject": { label: "رد مقاله", icon: "close", tone: "danger-soft" },
  "post:takedown": { label: "برداشتن مقاله", icon: "remove", tone: "danger-soft" },
  // Comment moderation
  "comment:approve": { label: "تأیید نظر", icon: "chat_bubble_outline", tone: "neutral" },
  "comment:reject": { label: "رد نظر", icon: "close", tone: "danger-soft" },
  "comment:spam": { label: "نشانه‌گذاری هرزنامه", icon: "flag", tone: "danger-soft" },
  "comment:delete": { label: "حذف نظر", icon: "trash", tone: "danger-soft" },
  // Taxonomy
  "category:create": { label: "ایجاد دسته", icon: "folder_add", tone: "neutral" },
  "category:update": { label: "ویرایش دسته", icon: "edit", tone: "neutral" },
  "category:delete": { label: "حذف دسته", icon: "trash", tone: "danger-soft" },
  "tag:create": { label: "ایجاد برچسب", icon: "label", tone: "neutral" },
  "tag:update": { label: "ویرایش برچسب", icon: "edit", tone: "neutral" },
  "tag:delete": { label: "حذف برچسب", icon: "trash", tone: "danger-soft" },
  "tag:merge": { label: "ادغام برچسب", icon: "merge", tone: "neutral" },
  // User management
  "user:ban": { label: "بن کاربر", icon: "ban", tone: "danger-soft" },
  "user:unban": { label: "رفع بن", icon: "unban", tone: "neutral" },
  "user:set-role": { label: "تغییر نقش", icon: "role_switch", tone: "neutral" },
  "user:revoke-sessions": { label: "پایان نشست", icon: "session", tone: "neutral" },
  // Site settings
  "settings:update": { label: "به‌روزرسانی تنظیمات", icon: "settings", tone: "neutral" },
};

// Bans, rejections, takedowns and deletions are the destructive actions; the
// badge renders them with the danger tokens and everything else as neutral.
export const AUDIT_DESTRUCTIVE_ACTIONS: ReadonlySet<AuditAction> = new Set([
  "post:reject",
  "post:takedown",
  "post:delete",
  "comment:reject",
  "comment:delete",
  "category:delete",
  "tag:delete",
  "user:ban",
]);

const KNOWN_ACTIONS: ReadonlySet<string> = new Set<string>(AUDIT_ACTIONS);
const KNOWN_TARGET_TYPES: ReadonlySet<string> = new Set<string>(
  AUDIT_TARGET_TYPES,
);

/** True only for an action this build writes, so a label lookup is safe. */
export function isAuditAction(value: string): value is AuditAction {
  return KNOWN_ACTIONS.has(value);
}

/** True only for a target type this build writes, so a filter is accepted. */
export function isAuditTargetType(value: string): value is AuditTargetType {
  return KNOWN_TARGET_TYPES.has(value);
}
