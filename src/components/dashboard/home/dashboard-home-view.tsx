import { ButtonLink } from "@/src/components/common/Button";
import DashboardStatsGrid from "@/src/components/dashboard/home/dashboard-stats-grid";
import RecentCommentsSection from "@/src/components/dashboard/home/recent-comments-section";
import RecentPostsSection from "@/src/components/dashboard/home/recent-posts-section";
import RejectedPostsSection from "@/src/components/dashboard/home/rejected-posts-section";
import EmptyState from "@/src/components/ui/empty-state";
import PageHeader from "@/src/components/ui/page-header";
import type { AuthorCommentItem } from "@/src/lib/db/author-comments";
import { NEW_POST_PATH } from "@/src/lib/constants/post-routes.constants";
import type {
  DashboardPostItem,
  DashboardRejectedPosts,
  DashboardStats,
} from "@/src/lib/types/dashboard-home.types";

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
 */
export default function DashboardHomeView({
  userName,
  stats,
  rejectedPosts,
  recentPosts,
  recentComments,
}: DashboardHomeViewProps) {
  const title = `سلام، ${userName}`;

  if (stats.totalPosts === 0) {
    return (
      <>
        <PageHeader title={title} />
        <EmptyState
          title="هنوز مقاله‌ای ننوشته‌ای"
          action={
            <ButtonLink href={NEW_POST_PATH}>نوشتن اولین مقاله</ButtonLink>
          }
        />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title={title}
        actions={<ButtonLink href={NEW_POST_PATH}>نوشتن مقاله</ButtonLink>}
      />

      <DashboardStatsGrid stats={stats} />

      <RejectedPostsSection posts={rejectedPosts} />

      <div className="grid gap-grid lg:grid-cols-2">
        <RecentPostsSection posts={recentPosts} />
        <RecentCommentsSection comments={recentComments} />
      </div>
    </>
  );
}
