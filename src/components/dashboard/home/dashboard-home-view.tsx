import { ButtonLink } from "@/src/components/common/Button";
import DashboardStatsGrid from "@/src/components/dashboard/home/dashboard-stats-grid";
import RecentCommentsSection from "@/src/components/dashboard/home/recent-comments-section";
import RecentPostsSection from "@/src/components/dashboard/home/recent-posts-section";
import RejectedPostsSection from "@/src/components/dashboard/home/rejected-posts-section";
import OverviewHeader from "@/src/components/dashboard/overview/overview-header";
import EmptyState from "@/src/components/ui/empty-state";
import type { AuthorCommentItem } from "@/src/lib/db/author-comments";
import { NEW_POST_PATH } from "@/src/lib/constants/post-routes.constants";
import type {
  DashboardPostItem,
  DashboardRejectedPosts,
  DashboardStats,
} from "@/src/lib/types/dashboard-home.types";
import { formatPersianFullDate } from "@/src/lib/utils/format-date";

type DashboardHomeViewProps = {
  userName: string;
  stats: DashboardStats;
  rejectedPosts: DashboardRejectedPosts;
  recentPosts: DashboardPostItem[];
  recentComments: AuthorCommentItem[];
};

/**
 * The whole home page. A user who has not written anything yet gets the
 * greeting and one card that leads to the editor: numbers and lists of nothing
 * would only take room.
 *
 * The page-level write button is hidden below lg because the bottom nav already
 * has the write entry there; from lg up it is the only page action.
 */
export default function DashboardHomeView({
  userName,
  stats,
  rejectedPosts,
  recentPosts,
  recentComments,
}: DashboardHomeViewProps) {
  const now = new Date();
  const title = `سلام، ${userName}`;
  const dateLabel = formatPersianFullDate(now);
  const dateTime = now.toISOString();

  if (stats.totalPosts === 0) {
    return (
      <>
        <OverviewHeader title={title} dateLabel={dateLabel} dateTime={dateTime} />
        <EmptyState
          title="هنوز مقاله‌ای ننوشته‌ای"
          action={
            <div className="hidden lg:flex">
              <ButtonLink href={NEW_POST_PATH}>نوشتن اولین مقاله</ButtonLink>
            </div>
          }
        />
      </>
    );
  }

  return (
    <>
      <OverviewHeader
        title={title}
        dateLabel={dateLabel}
        dateTime={dateTime}
        actions={<ButtonLink href={NEW_POST_PATH}>نوشتن مقاله</ButtonLink>}
      />

      <DashboardStatsGrid stats={stats} />

      <RejectedPostsSection posts={rejectedPosts} />

      <div className="grid gap-grid-dashboard lg:grid-cols-2">
        <RecentPostsSection posts={recentPosts} />
        <RecentCommentsSection comments={recentComments} />
      </div>
    </>
  );
}
