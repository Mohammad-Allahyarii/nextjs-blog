import { Suspense } from "react";

import AdminOverviewView from "@/src/components/dashboard/admin/admin-overview-view";
import PageHeader from "@/src/components/ui/page-header";
import Skeleton from "@/src/components/ui/skeleton";
import { hasPermission, requirePermission } from "@/src/lib/dal";
import { getAdminOverview } from "@/src/lib/db/admin-overview";
import { cn } from "@/src/lib/utils/ui.utils";

const STAT_CARD_CLASS =
  "rounded-card border border-border bg-surface p-3 shadow-card sm:p-card";

// The posts and comments groups hold four cards: three columns at xl, and the
// last card spans both columns below that.
const StatCardSkeleton = ({ className }: { className?: string }) => {
  return (
    <div className={cn(STAT_CARD_CLASS, className)}>
      <Skeleton className="h-5 w-20 max-w-full" />
      <Skeleton className="mt-1 h-10 w-16" />
    </div>
  );
};

const OverviewSkeleton = () => {
  return (
    <div aria-busy="true" className="flex flex-col gap-section-dashboard">
      {Array.from({ length: 2 }).map((_, section) => (
        <div key={section} className="flex flex-col gap-3">
          <Skeleton className="h-7 w-28" />
          <div className="grid grid-cols-2 gap-3 sm:gap-grid xl:grid-cols-3">
            {Array.from({ length: 4 }).map((_, card) => (
              <StatCardSkeleton
                key={card}
                className={card === 3 ? "col-span-2 xl:col-span-1" : undefined}
              />
            ))}
          </div>
        </div>
      ))}

      <div className="flex flex-col gap-3">
        <Skeleton className="h-7 w-28" />
        <div className="grid grid-cols-2 gap-3 sm:gap-grid xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, card) => (
            <StatCardSkeleton key={card} />
          ))}
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    </div>
  );
};

const AdminOverviewPage = async () => {
  // Layouts are not re-run on client navigation, so the page checks its own
  // access before reading any block.
  await requirePermission({ adminPanel: ["access"] });

  return (
    <div className="flex flex-col gap-section-dashboard px-gutter py-section-dashboard">
      <PageHeader
        title="نمای کلی"
        description="وضعیت مقاله‌ها، نظرها و کاربران سامانه در یک نگاه"
      />
      <Suspense fallback={<OverviewSkeleton />}>
        <AdminOverviewContent />
      </Suspense>
    </div>
  );
};

async function AdminOverviewContent() {
  // The blocks themselves are null when the viewer may not read them, so the
  // view hides a block from the data alone and never from a role name.
  const [overview, canReviewPosts, canModerateComments] = await Promise.all([
    getAdminOverview(),
    hasPermission({ post: ["review"] }),
    hasPermission({ comment: ["moderate"] }),
  ]);

  return (
    <AdminOverviewView
      overview={overview}
      queueAccess={{ posts: canReviewPosts, comments: canModerateComments }}
    />
  );
}

export default AdminOverviewPage;
