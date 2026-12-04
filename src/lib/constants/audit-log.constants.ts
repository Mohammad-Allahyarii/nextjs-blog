// Persian labels for the audit log screens.
// Dependency free: the schema, the data layer and the components all import it.

import {
  AUDIT_ACTIONS,
  AUDIT_TARGET_TYPES,
  type AuditAction,
  type AuditTargetType,
} from "@/src/lib/constants/audit.constants";

export const AUDIT_LOG_PATH = "/dashboard/admin/audit-log";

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
