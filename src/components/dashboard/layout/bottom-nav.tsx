"use client";

import { usePathname } from "next/navigation";
import { useSyncExternalStore, type ReactNode } from "react";

import EllipsisIcon from "@/src/components/icons/ellipsis-icon";
import FileTextIcon from "@/src/components/icons/file-text-icon";
import LayoutDashboardIcon from "@/src/components/icons/layout-dashboard-icon";
import MessageCircleIcon from "@/src/components/icons/message-circle-icon";
import SquarePenIcon from "@/src/components/icons/square-pen-icon";
import BottomNavBar, {
  type BottomNavItem,
} from "@/src/components/ui/bottom-nav";
import MoreSheet from "@/src/components/dashboard/layout/more-sheet";
import type { NavGroup } from "@/src/lib/constants/dashboard.constants";
import { NEW_POST_PATH } from "@/src/lib/constants/post-routes.constants";
import type { Role } from "@/src/lib/permissions";
import type {
  NavBadgeCounts,
  NavItem,
} from "@/src/lib/types/dashboardUi.types";
import {
  getDashboardMoreSheetServerSnapshot,
  getDashboardMoreSheetSnapshot,
  setDashboardMoreSheetOpen,
  subscribeDashboardMoreSheet,
} from "@/src/lib/utils/dashboard-more-sheet.utils";
import {
  DASHBOARD_HOME_PATH,
  getDashboardBottomNavState,
  hasPendingWork,
} from "@/src/lib/utils/bottom-nav.utils";
import type { NavActiveState } from "@/src/lib/utils/site-nav.utils";

const NAV_LABEL = "ناوبری پایین";
const NAV_CLASS = "lg:hidden";
const MORE_DOT_LABEL = "کارهای در انتظار بررسی";

function withActiveState(
  item: BottomNavItem,
  state: NavActiveState,
): BottomNavItem {
  if (state === null) return item;

  return {
    ...item,
    active: true,
    ariaCurrent: state === "exact" ? "page" : "true",
  };
}

type BottomNavProps = {
  /** The permitted "my posts" item, or null when it is filtered out. */
  posts: NavItem | null;
  /** The permitted comments item, or null when it is filtered out. */
  comments: NavItem | null;
  /** The permitted groups the "more" sheet shows. */
  moreGroups: NavGroup[];
  badgeCounts: NavBadgeCounts;
  userCard: ReactNode;
  /** The real role badge in the "more" sheet header. */
  role?: Role;
};

export default function BottomNav({
  posts,
  comments,
  moreGroups,
  badgeCounts,
  userCard,
  role,
}: BottomNavProps) {
  const pathname = usePathname();
  const moreOpen = useSyncExternalStore(
    subscribeDashboardMoreSheet,
    getDashboardMoreSheetSnapshot,
    getDashboardMoreSheetServerSnapshot,
  );

  const items: BottomNavItem[] = [
    withActiveState(
      {
        key: "dashboard",
        label: "پیشخوان",
        href: DASHBOARD_HOME_PATH,
        icon: LayoutDashboardIcon,
      },
      getDashboardBottomNavState(pathname, DASHBOARD_HOME_PATH, NEW_POST_PATH),
    ),
  ];

  if (posts !== null) {
    items.push(
      withActiveState(
        {
          key: "posts",
          label: posts.label,
          href: posts.href,
          icon: FileTextIcon,
        },
        getDashboardBottomNavState(pathname, posts.href, NEW_POST_PATH),
      ),
    );
  }

  items.push({
    key: "write",
    label: "نوشتن",
    href: NEW_POST_PATH,
    icon: SquarePenIcon,
    primary: true,
    active: pathname === NEW_POST_PATH,
  });

  if (comments !== null) {
    items.push(
      withActiveState(
        {
          key: "comments",
          label: comments.label,
          href: comments.href,
          icon: MessageCircleIcon,
        },
        getDashboardBottomNavState(pathname, comments.href, NEW_POST_PATH),
      ),
    );
  }

  items.push({
    key: "more",
    label: "بیشتر",
    icon: EllipsisIcon,
    onClick: () => setDashboardMoreSheetOpen(true),
    ariaHaspopup: "dialog",
    ariaExpanded: moreOpen,
    dot: hasPendingWork(badgeCounts),
    dotLabel: MORE_DOT_LABEL,
  });

  return (
    <>
      <BottomNavBar
        label={NAV_LABEL}
        items={items}
        routeKey={pathname}
        hideOnScroll={false}
        className={NAV_CLASS}
      />
      <MoreSheet
        open={moreOpen}
        onClose={() => setDashboardMoreSheetOpen(false)}
        groups={moreGroups}
        badgeCounts={badgeCounts}
        userCard={userCard}
        role={role}
      />
    </>
  );
}
