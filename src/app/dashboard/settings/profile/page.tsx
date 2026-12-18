import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Suspense } from "react";
import { notFound } from "next/navigation";

import AvatarForm from "@/src/components/dashboard/settings/avatar-form";
import ProfileNameForm from "@/src/components/dashboard/settings/profile-name-form";
import ProfileSettingsSkeleton from "@/src/components/dashboard/settings/profile-settings-skeleton";
import PageHeader from "@/src/components/ui/page-header";
import { requireUser } from "@/src/lib/dal";
import { db } from "@/src/lib/db";

export const metadata: Metadata = {
  title: "تنظیمات پروفایل",
};

type CardProps = {
  titleId: string;
  title: string;
  description: string;
  children: ReactNode;
};

function SettingsCard({ titleId, title, description, children }: CardProps) {
  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-col gap-4 rounded-card border border-border bg-surface p-card w-full"
    >
      <div className="flex flex-col gap-1 text-start">
        <h2 id={titleId} className="text-headline-sm text-foreground">
          {title}
        </h2>
        <p className="text-body-sm text-muted-foreground">{description}</p>
      </div>
      {children}
    </section>
  );
}

export default function ProfileSettingsPage() {
  return (
    <div className="flex flex-col w-full gap-section-dashboard px-gutter py-section-dashboard">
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

  const profile = await db.user.findUnique({
    where: { id: user.id },
    select: { firstName: true, lastName: true, name: true, image: true },
  });
  if (!profile) notFound();

  // The letter avatar uses the first name; a missing one falls back to `name`.
  const displayName = profile.firstName ?? profile.name;

  return (
    <div className="flex flex-col gap-grid min-w-full max-w-reading">
      <SettingsCard
        titleId="avatar-settings-title"
        title="تصویر پروفایل"
        description="یک تصویر مربعی، حداکثر ۲ مگابایت. بدون تصویر، حرف اول نام نمایش داده می‌شود."
      >
        <AvatarForm initialImage={profile.image} displayName={displayName} />
      </SettingsCard>

      <SettingsCard
        titleId="name-settings-title"
        title="نام نمایشی"
        description="این نام کنار نوشته‌ها و نظرهای شما نمایش داده می‌شود."
      >
        <ProfileNameForm
          initialValues={{
            firstName: profile.firstName ?? "",
            lastName: profile.lastName ?? "",
          }}
        />
      </SettingsCard>
    </div>
  );
}
