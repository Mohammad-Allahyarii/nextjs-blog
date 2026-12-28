import { Suspense } from "react";

import AdminOverviewSkeleton from "@/src/components/dashboard/admin/admin-overview-skeleton";
import AdminOverviewView from "@/src/components/dashboard/admin/admin-overview-view";
import OverviewHeader from "@/src/components/dashboard/overview/overview-header";
import { hasPermission, requirePermission } from "@/src/lib/dal";
import { getAdminOverview } from "@/src/lib/db/admin-overview";
import { formatPersianFullDate } from "@/src/lib/utils/format-date";

const AdminOverviewPage = async () => {
  // Layouts are not re-run on client navigation, so the page checks its own
  // access before reading any block.
  await requirePermission({ adminPanel: ["access"] });

  const now = new Date();

  return (
    <div className="mx-auto flex w-full max-w-dashboard flex-col gap-section-dashboard px-gutter-dashboard py-6">
      <OverviewHeader
        title="نمای کلی"
        description="وضعیت مقاله‌ها، نظرها و کاربران سامانه در یک نگاه"
        chipLabel="تحریریه"
        dateLabel={formatPersianFullDate(now)}
        dateTime={now.toISOString()}
      />
      <Suspense fallback={<AdminOverviewSkeleton />}>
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
