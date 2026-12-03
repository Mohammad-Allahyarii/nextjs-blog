import type { IconName } from "@/src/components/icons/icon";
import type { PermissionInput } from "@/src/lib/permissions";

export type NavItem = {
  label: string;
  href: string;
  icon: IconName;
  /** Missing means every signed-in user may see the item. */
  permission?: PermissionInput;
  /** Optional counter rendered beside the label; the key selects its value. */
  badge?: "pendingPosts" | "pendingComments";
}

/** Loaded counts for the badges the visible navigation currently shows. */
export type NavBadgeCounts = Partial<
  Record<NonNullable<NavItem["badge"]>, number>
>;
