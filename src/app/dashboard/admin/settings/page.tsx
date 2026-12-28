import { Suspense } from "react";
import SettingsForm from "@/src/components/dashboard/settings/settings-form";
import SettingsSkeleton from "@/src/components/dashboard/settings/settings-skeleton";
import PageHeader from "@/src/components/ui/page-header";
import { requirePermission } from "@/src/lib/dal";
import { getSiteSettings } from "@/src/lib/db/settings";

const SettingsPage = () => {
  return (
    <div className="mx-auto flex w-full max-w-settings flex-col gap-section-dashboard px-gutter-dashboard py-6">
      <PageHeader title="تنظیمات" description="تنظیمات کلی بلاگ" />
      <Suspense fallback={<SettingsSkeleton />}>
        <SettingsContent />
      </Suspense>
    </div>
  );
};

async function SettingsContent() {
  // Layouts are not re-run on client navigation, so the page checks its own
  // permission as well.
  await requirePermission({ settings: ["manage"] });

  const { requirePostApproval, requireCommentApproval } =
    await getSiteSettings();

  return (
    <SettingsForm
      initialRequirePostApproval={requirePostApproval}
      initialRequireCommentApproval={requireCommentApproval}
    />
  );
}

export default SettingsPage;
