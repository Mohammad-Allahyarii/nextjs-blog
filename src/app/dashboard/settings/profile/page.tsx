import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";

import ProfileSettingsSkeleton from "@/src/components/dashboard/settings/profile-settings-skeleton";
import ProfileSettingsView from "@/src/components/dashboard/settings/profile-settings-view";
import PageHeader from "@/src/components/ui/page-header";
import { getCurrentUser, requireUser } from "@/src/lib/dal";
import { db } from "@/src/lib/db";

export const metadata: Metadata = {
  title: "تنظیمات پروفایل",
};

export default function ProfileSettingsPage() {
  return (
    <div className="mx-auto flex w-full max-w-profile flex-col gap-section-dashboard px-gutter-dashboard py-6">
      <PageHeader
        title="تنظیمات پروفایل"
        description="تصویر و نام نمایشی خود را اینجا تغییر دهید."
      />
      <Suspense fallback={<ProfileSettingsSkeleton />}>
        <ProfileSettingsContent />
      </Suspense>
    </div>
  );
}

async function ProfileSettingsContent() {
  const user = await requireUser();

  const [profile, currentUser] = await Promise.all([
    db.user.findUnique({
      where: { id: user.id },
      select: { firstName: true, lastName: true, name: true, image: true },
    }),
    getCurrentUser(),
  ]);
  if (!profile) notFound();

  // The letter avatar uses the first name; a missing one falls back to `name`.
  const displayName = profile.firstName ?? profile.name;

  return (
    <ProfileSettingsView
      initialValues={{
        firstName: profile.firstName ?? "",
        lastName: profile.lastName ?? "",
      }}
      fallbackName={displayName}
      email={currentUser?.email ?? user.email}
      role={currentUser?.role ?? "user"}
      initialImage={profile.image}
    />
  );
}
