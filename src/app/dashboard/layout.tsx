import type { Metadata } from "next";
import { Suspense, cache } from "react";
import { getCachedPendingCommentsCount } from "@/src/lib/cache/pending-comments.cache";
import { getCachedPendingPostsCount } from "@/src/lib/cache/pending-posts.cache";
import {
  DASHBOARD_PROFILE_PATH,
  navGroups,
  type NavGroup,
} from "@/src/lib/constants/dashboard.constants";
import { getCurrentUser, getRole, hasPermission, requireUser } from "@/src/lib/dal";
import type { PermissionInput } from "@/src/lib/permissions";
import type { NavBadgeCounts } from "@/src/lib/types/dashboardUi.types";
import NavList from "@/src/components/dashboard/layout/nav-list";
import { filterNavGroups } from "@/src/lib/utils/nav-visibility";
import {
  DASHBOARD_COMMENTS_PATH,
  DASHBOARD_HOME_PATH,
  findNavItemByHref,
  getRemainingNavGroups,
} from "@/src/lib/utils/bottom-nav.utils";
import { NEW_POST_PATH, POSTS_PATH } from "@/src/lib/constants/post-routes.constants";
import UserCard from "@/src/components/dashboard/layout/user-card";
import Sidebar from "@/src/components/dashboard/layout/sidebar";
import Topbar from "@/src/components/dashboard/layout/topbar";
import MobileShell from "@/src/components/dashboard/layout/mobile-shell";
import BottomNav from "@/src/components/dashboard/layout/bottom-nav";
import SidebarNavSkeleton from "@/src/components/dashboard/layout/sidebar-nav-skeleton";
import UserCardSkeleton from "@/src/components/dashboard/layout/user-card-skeleton";
import BottomNavSkeleton from "@/src/components/dashboard/layout/bottom-nav-skeleton";
import SkipLink from "@/src/components/dashboard/layout/skip-link";
import NotificationBell from "@/src/components/dashboard/notifications/notification-bell";
import MotionProvider from "@/src/components/ui/motion-provider";
import Skeleton from "@/src/components/ui/skeleton";

// The signed-in area covers /dashboard and /dashboard/admin, and none of it
// should ever appear in a search result.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

// The session read below cannot be part of a static shell, so this segment
// keeps blocking on the server instead of opting into instant navigation.
export const instant = false;

// Identical permissions share one check, and key order never changes the key.
function permissionKey(permission: PermissionInput): string {
  return Object.entries(permission)
    .map(
      ([resource, actions]) =>
        `${resource}:${[...(actions ?? [])].sort().join(",")}`,
    )
    .sort()
    .join("|");
}

// Cached so the sidebar, the more sheet and the bottom nav share one permission pass.
const getVisibleNavGroups = cache(async (): Promise<NavGroup[]> => {
  const requirements = new Map<string, PermissionInput>();

  for (const group of navGroups) {
    if (group.permission) {
      requirements.set(permissionKey(group.permission), group.permission);
    }
    for (const item of group.items) {
      if (item.permission) {
        requirements.set(permissionKey(item.permission), item.permission);
      }
    }
  }

  const entries = [...requirements.entries()];
  const results = await Promise.all(
    entries.map(([, permission]) => hasPermission(permission)),
  );
  const allowed = new Set(
    entries.filter((_, index) => results[index]).map(([key]) => key),
  );

  const canSee = (permission?: PermissionInput) =>
    !permission || allowed.has(permissionKey(permission));

  return filterNavGroups(navGroups, canSee);
});

// A count is read only for a badge the current user can actually see, and the
// visible groups are already cached above, so this adds no extra permission check.
const getNavBadgeCounts = cache(async (): Promise<NavBadgeCounts> => {
  const groups = await getVisibleNavGroups();
  const showsBadge = (badge: keyof NavBadgeCounts) =>
    groups.some((group) =>
      group.items.some((item) => item.badge === badge),
    );

  const counts: NavBadgeCounts = {};

  if (showsBadge("pendingPosts")) {
    counts.pendingPosts = await getCachedPendingPostsCount();
  }
  if (showsBadge("pendingComments")) {
    counts.pendingComments = await getCachedPendingCommentsCount();
  }

  return counts;
});

// Links the bottom bar shows itself; the "more" sheet holds what is left.
const BOTTOM_BAR_HREFS = [
  DASHBOARD_HOME_PATH,
  POSTS_PATH,
  NEW_POST_PATH,
  DASHBOARD_COMMENTS_PATH,
];

async function NavListWithPermissions() {
  const groups = await getVisibleNavGroups();

  return (
    <NavList
      // Profile settings stays in the more sheet only; the sidebar user card links there.
      groups={getRemainingNavGroups(groups, [DASHBOARD_PROFILE_PATH])}
      badgeCounts={await getNavBadgeCounts()}
    />
  );
}

async function BottomNavWithPermissions() {
  const groups = await getVisibleNavGroups();
  const badgeCounts = await getNavBadgeCounts();
  const role = await getRole();

  return (
    <BottomNav
      posts={findNavItemByHref(groups, POSTS_PATH)}
      comments={findNavItemByHref(groups, DASHBOARD_COMMENTS_PATH)}
      badgeCounts={badgeCounts}
      moreGroups={getRemainingNavGroups(groups, BOTTOM_BAR_HREFS)}
      role={role ?? undefined}
      userCard={
        <Suspense fallback={<UserCardSkeleton />}>
          <UserCardWithUser variant="sheet" />
        </Suspense>
      }
    />
  );
}

async function UserCardWithUser(
  { variant = "sidebar" }: { variant?: "sidebar" | "sheet" } = {},
) {
  const user = await getCurrentUser();
  if (!user) return null;

  return <UserCard user={user} variant={variant} />;
}

const Dashboard = async ({ children }: LayoutProps<"/dashboard">) => {
  const user = await requireUser();
  const role = await getRole();

  // The bell reads the current time and the viewer's own rows, so it streams
  // inside its own boundary instead of holding up the rest of the shell.
  const notifications = (
    <Suspense
      fallback={
        <div className="inline-flex">
          <Skeleton className="size-control-md rounded-control max-lg:size-control-touch" />
        </div>
      }
    >
      <NotificationBell userId={user.id} />
    </Suspense>
  );

  return (
    <MotionProvider>
      <SkipLink />
      <div className="min-h-dvh bg-background">
        <Sidebar
          role={role ?? undefined}
          nav={
            <Suspense fallback={<SidebarNavSkeleton />}>
              <NavListWithPermissions />
            </Suspense>
          }
          user={
            <Suspense fallback={<UserCardSkeleton />}>
              <UserCardWithUser />
            </Suspense>
          }
        />

        <div className="flex min-h-dvh min-w-0 flex-col lg:ps-sidebar">
          <MobileShell
            userName={user.name}
            userImage={user.image ?? null}
            notifications={notifications}
          />

          <Topbar
            userName={user.name}
            userImage={user.image ?? null}
            notifications={notifications}
          />

          {/* Pages already own their own `px-gutter py-section-dashboard`, so the
              shell only reserves the space the bottom bar needs. */}
          <main
            id="main-content"
            className="flex min-w-0 flex-1 flex-col pb-[calc(env(safe-area-inset-bottom)+6rem)] lg:pb-0"
          >
            <div className="mx-auto flex w-full min-w-0 max-w-canvas flex-1 flex-col">
              {children}
            </div>
          </main>
        </div>

        <Suspense fallback={<BottomNavSkeleton />}>
          <BottomNavWithPermissions />
        </Suspense>
      </div>
    </MotionProvider>
  );
};

export default Dashboard;
