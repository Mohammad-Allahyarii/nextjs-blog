import { Suspense } from "react";

import AdminOverviewView from "@/src/components/dashboard/admin/admin-overview-view";
import PageHeader from "@/src/components/ui/page-header";
import Skeleton from "@/src/components/ui/skeleton";
import { hasPermission, requirePermission } from "@/src/lib/dal";
import { getAdminOverview } from "@/src/lib/db/admin-overview";

const OverviewSkeleton = () => {
  return (
    <div aria-busy="true" className="flex flex-col gap-section-dashboard">
      {Array.from({ length: 3 }).map((_, section) => (
        <div key={section} className="flex flex-col gap-3">
          <Skeleton className="h-6 w-28" />
          <div className="grid gap-grid sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }).map((_, card) => (
              <Skeleton key={card} className="h-28 w-full" />
            ))}
          </div>
        </div>
      ))}
      <Skeleton className="h-64 w-full" />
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
