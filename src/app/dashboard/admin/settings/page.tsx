import { Suspense } from "react";
import SettingsForm from "@/src/components/dashboard/settings/settings-form";
import SettingsSkeleton from "@/src/components/dashboard/settings/settings-skeleton";
import PageHeader from "@/src/components/ui/page-header";
import { requirePermission } from "@/src/lib/dal";
import { getSiteSettings } from "@/src/lib/db/settings";

const SettingsPage = () => {
  return (
    <Suspense fallback={<SettingsSkeleton />}>
      <SettingsContent />
    </Suspense>
  );
};

async function SettingsContent() {
  // Layouts are not re-run on client navigation, so the page checks its own
  // permission as well.
  await requirePermission({ settings: ["manage"] });

  const { requirePostApproval, requireCommentApproval } =
    await getSiteSettings();

  return (
    <div className="flex flex-col gap-section-dashboard px-gutter py-section-dashboard">
      <PageHeader title="تنظیمات" description="تنظیمات کلی بلاگ" />
      <SettingsForm
        initialRequirePostApproval={requirePostApproval}
        initialRequireCommentApproval={requireCommentApproval}
      />
    </div>
  );
}

export default SettingsPage;
