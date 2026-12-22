"use client";

import { usePathname, useSearchParams } from "next/navigation";

import HouseIcon from "@/src/components/icons/house-icon";
import LayoutGridIcon from "@/src/components/icons/layout-grid-icon";
import NewspaperIcon from "@/src/components/icons/newspaper-icon";
import SearchIcon from "@/src/components/icons/search-icon";
import SquarePenIcon from "@/src/components/icons/square-pen-icon";
import BottomNav, {
  type BottomNavItem,
} from "@/src/components/ui/bottom-nav";
import { authClient } from "@/src/lib/auth-client";
import { SEARCH_PATH } from "@/src/lib/constants/blog-routes.constants";
import { NEW_POST_PATH } from "@/src/lib/constants/post-routes.constants";
import { buildAuthLoginPath } from "@/src/lib/utils/callback-path.utils";
import {
  getNavActiveState,
  type NavActiveState,
} from "@/src/lib/utils/site-nav.utils";

const NAV_LABEL = "ناوبری پایین";
const NAV_CLASS = "md:hidden";

const SEARCH_ITEM: BottomNavItem = {
  key: "search",
  label: "جستجو",
  href: SEARCH_PATH,
  icon: SearchIcon,
};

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

export default function SiteBottomNav() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const { data, isPending } = authClient.useSession();

  const signedIn = data?.user !== undefined;
  // While the session is still loading, the write link points at the editor so
  // a signed-in reader never flashes the login page.
  const writeHref =
    isPending || signedIn ? NEW_POST_PATH : buildAuthLoginPath(NEW_POST_PATH);

  const items: BottomNavItem[] = [
    withActiveState(
      { key: "home", label: "خانه", href: "/", icon: HouseIcon },
      getNavActiveState(pathname, "/"),
    ),
    withActiveState(
      { key: "blog", label: "مقالات", href: "/blog", icon: NewspaperIcon },
      getNavActiveState(pathname, "/blog"),
    ),
    {
      key: "write",
      label: "نوشتن",
      href: writeHref,
      icon: SquarePenIcon,
      primary: true,
      active: pathname === NEW_POST_PATH,
    },
    withActiveState(
      {
        key: "categories",
        label: "دسته‌ها",
        href: "/categories",
        icon: LayoutGridIcon,
      },
      getNavActiveState(pathname, "/categories"),
    ),
    withActiveState(SEARCH_ITEM, getNavActiveState(pathname, SEARCH_PATH)),
  ];

  return (
    <BottomNav
      label={NAV_LABEL}
      items={items}
      routeKey={`${pathname}?${search}`}
      className={NAV_CLASS}
    />
  );
}

/** The prerendered stand-in: the same bar with no active state. */
export function SiteBottomNavFallback() {
  return (
    <BottomNav
      label={NAV_LABEL}
      className={NAV_CLASS}
      items={[
        { key: "home", label: "خانه", href: "/", icon: HouseIcon },
        { key: "blog", label: "مقالات", href: "/blog", icon: NewspaperIcon },
        {
          key: "write",
          label: "نوشتن",
          href: NEW_POST_PATH,
          icon: SquarePenIcon,
          primary: true,
        },
        {
          key: "categories",
          label: "دسته‌ها",
          href: "/categories",
          icon: LayoutGridIcon,
        },
        SEARCH_ITEM,
      ]}
    />
  );
}
