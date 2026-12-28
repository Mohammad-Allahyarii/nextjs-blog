import { Suspense } from "react";

import DashboardHomeSkeleton from "@/src/components/dashboard/home/dashboard-home-skeleton";
import DashboardHomeView from "@/src/components/dashboard/home/dashboard-home-view";
import { requireUser } from "@/src/lib/dal";
import { listRecentAuthorComments } from "@/src/lib/db/author-comments";
import {
  getDashboardStats,
  HOME_LIST_LIMIT,
  listRecentOwnPosts,
  listRejectedOwnPosts,
} from "@/src/lib/db/dashboard-home";

const DashboardPage = async () => {
  const user = await requireUser();

  return (
    <div className="mx-auto flex w-full max-w-dashboard flex-col gap-section-dashboard px-gutter-dashboard py-6">
      <Suspense fallback={<DashboardHomeSkeleton />}>
        <DashboardHomeContent userName={user.name} userId={user.id} />
      </Suspense>
    </div>
  );
};

async function DashboardHomeContent({
  userName,
  userId,
}: {
  userName: string;
  userId: string;
}) {
  // The id comes from the session and never from the URL, so the four blocks
  // can only read the viewer's own rows. The data is per user, so nothing here
  // is cached.
  const [stats, rejectedPosts, recentPosts, recentComments] = await Promise.all([
    getDashboardStats(userId),
    listRejectedOwnPosts(userId),
    listRecentOwnPosts(userId),
    listRecentAuthorComments(userId, HOME_LIST_LIMIT),
  ]);

  return (
    <DashboardHomeView
      userName={userName}
      stats={stats}
      rejectedPosts={rejectedPosts}
      recentPosts={recentPosts}
      recentComments={recentComments}
    />
  );
}

export default DashboardPage;
