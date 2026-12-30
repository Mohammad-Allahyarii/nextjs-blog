import type { Role } from "@/src/lib/permissions";

export const roleLabels: Record<Role, string> = {
  user: "نویسنده",
  moderator: "ناظر",
  editor: "ویراستار",
  admin: "نویسنده / مدیر سامانه",
};

export const UNKNOWN_ROLE_LABEL = "نقش نامشخص";

/** True only for a role this build knows, so a label lookup is safe. */
export function isKnownRole(value: unknown): value is Role {
  return (
    typeof value === "string" &&
    Object.prototype.hasOwnProperty.call(roleLabels, value)
  );
}

/**
 * The Persian label of a role value. Empty values return null so the caller
 * can hide the row; an unknown non-empty value gets a generic label.
 */
export function getRoleLabel(value: string | null | undefined): string | null {
  if (typeof value !== "string" || value.length === 0) return null;
  return isKnownRole(value) ? roleLabels[value] : UNKNOWN_ROLE_LABEL;
}
