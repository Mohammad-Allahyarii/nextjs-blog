import type { NavGroup } from "@/src/lib/constants/dashboard.constants";
import type {
  NavBadgeCounts,
  NavItem,
} from "@/src/lib/types/dashboardUi.types";
import type { NavActiveState } from "@/src/lib/utils/site-nav.utils";

export type BottomNavIndicatorItem = {
  key: string;
  active?: boolean;
  primary?: boolean;
};

export type BottomNavIndicatorRect = { x: number; width: number };

export type BottomNavIndicatorFrames = { x: number[]; width: number[] };

export type BottomNavClickModifiers = {
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
  defaultPrevented?: boolean;
};

export const DASHBOARD_HOME_PATH = "/dashboard";
export const DASHBOARD_COMMENTS_PATH = "/dashboard/comments";

/** The permitted nav item with this link, or null when it is filtered out. */
export function findNavItemByHref(
  groups: readonly NavGroup[],
  href: string,
): NavItem | null {
  for (const group of groups) {
    for (const item of group.items) {
      if (item.href === href) return item;
    }
  }

  return null;
}

/**
 * The groups and items left for the "more" sheet once the bottom bar already
 * shows its own links. A group with no item left is dropped.
 */
export function getRemainingNavGroups(
  groups: readonly NavGroup[],
  shownHrefs: readonly string[],
): NavGroup[] {
  return groups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => !shownHrefs.includes(item.href)),
    }))
    .filter((group) => group.items.length > 0);
}

/**
 * Dashboard home matches its own page only. The other links keep their active
 * state on the pages below them, except the new post page: the center write
 * action owns that page.
 */
export function getDashboardBottomNavState(
  pathname: string,
  href: string,
  newPostPath: string,
): NavActiveState {
  if (href === DASHBOARD_HOME_PATH) return pathname === href ? "exact" : null;

  if (pathname === href) return "exact";
  if (pathname === newPostPath) return null;
  if (pathname.startsWith(`${href}/`)) return "parent";

  return null;
}

/**
 * The item that owns the shared pill. A tap sets the optimistic key until the
 * route catches up; when the route has no owner (a "more" sheet page, or the
 * raised primary action), no key is returned and the pill hides.
 */
export function getBottomNavIndicatorKey(
  items: readonly BottomNavIndicatorItem[],
  optimisticKey: string | null,
): string | null {
  if (optimisticKey !== null) {
    const optimistic = items.find((item) => item.key === optimisticKey);
    if (optimistic !== undefined) {
      return optimistic.primary === true ? null : optimistic.key;
    }
  }

  return (
    items.find((item) => item.active === true && item.primary !== true)?.key ??
    null
  );
}

/**
 * Three keyframes split the motion in two phases: the leading edge reaches the
 * target first while the trailing edge stays, then the trailing edge catches
 * up. Coordinates are physical pixels from the container's left, so the same
 * math works in RTL and after a resize.
 */
export function getBottomNavIndicatorKeyframes(
  from: BottomNavIndicatorRect,
  to: BottomNavIndicatorRect,
): BottomNavIndicatorFrames {
  const fromRight = from.x + from.width;
  const toRight = to.x + to.width;
  const fromCenter = from.x + from.width / 2;
  const toCenter = to.x + to.width / 2;

  if (toCenter >= fromCenter) {
    return {
      x: [from.x, from.x, to.x],
      width: [from.width, toRight - from.x, to.width],
    };
  }

  return {
    x: [from.x, to.x, to.x],
    width: [from.width, fromRight - to.x, to.width],
  };
}

/** Modified clicks (new tab, middle click) leave the indicator where it is. */
export function isPlainBottomNavClick(click: BottomNavClickModifiers): boolean {
  return (
    click.button === 0 &&
    !click.metaKey &&
    !click.ctrlKey &&
    !click.shiftKey &&
    !click.altKey &&
    click.defaultPrevented !== true
  );
}

/** True when a pending post or comment needs a look from this user. */
export function hasPendingWork(badgeCounts: NavBadgeCounts | undefined): boolean {
  if (badgeCounts === undefined) return false;

  return (
    (badgeCounts.pendingPosts ?? 0) > 0 ||
    (badgeCounts.pendingComments ?? 0) > 0
  );
}
