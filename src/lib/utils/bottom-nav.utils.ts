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

export type BottomNavIndicatorMemory = {
  key: string;
  rect: BottomNavIndicatorRect;
};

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

// The pill box outlives a single bar instance: a Suspense fallback swap or a
// route with no active item must not reset where the next slide starts.
const indicatorMemory = new Map<string, BottomNavIndicatorMemory>();

/** Saves the pill box of the active item for this bar. */
export function rememberBottomNavIndicator(
  barId: string,
  key: string,
  rect: BottomNavIndicatorRect,
): void {
  indicatorMemory.set(barId, { key, rect });
}

/** The last pill box saved for this bar, or null before its first placement. */
export function readBottomNavIndicator(
  barId: string,
): BottomNavIndicatorMemory | null {
  return indicatorMemory.get(barId) ?? null;
}

/** Drops the saved pill box of a bar. */
export function clearBottomNavIndicator(barId: string): void {
  indicatorMemory.delete(barId);
}

/**
 * True only for keyboard focus. A pointer focus on a bar item must not pin the
 * bar open while the page scrolls.
 */
export function isKeyboardNavFocus(
  target: { matches?: (selector: string) => boolean } | null,
): boolean {
  if (target === null || typeof target.matches !== "function") return false;

  try {
    return target.matches(":focus-visible");
  } catch {
    // An engine without :focus-visible keeps the keyboard reveal.
    return true;
  }
}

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
 * The item that owns the shared pill. The route is the source of truth, so a
 * page with no owning bar item (a "more" sheet page, or the raised primary
 * action) returns no key and hides the pill.
 */
export function getBottomNavIndicatorKey(
  items: readonly BottomNavIndicatorItem[],
  optimisticKey: string | null = null,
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
