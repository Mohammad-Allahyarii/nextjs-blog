// Shared by every navigation surface, so a new item is never shown by one and
// hidden by another. The caller supplies the permission checks.

import type { NavGroup } from "@/src/lib/constants/dashboard.constants";
import type { PermissionInput } from "@/src/lib/permissions";

/** An item or group without a permission is visible to every signed-in user. */
export function filterNavGroups(
  groups: readonly NavGroup[],
  canSee: (permission?: PermissionInput) => boolean,
): NavGroup[] {
  return groups
    .filter((group) => canSee(group.permission))
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => canSee(item.permission)),
    }))
    .filter((group) => group.items.length > 0);
}
