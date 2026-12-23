"use client";

import { useState, type ReactNode } from "react";
import { m, useReducedMotion } from "motion/react";

import AvatarForm from "@/src/components/dashboard/settings/avatar-form";
import ProfileAccountCard from "@/src/components/dashboard/settings/profile-account-card";
import ProfileIdentityCard from "@/src/components/dashboard/settings/profile-identity-card";
import ProfileNameForm from "@/src/components/dashboard/settings/profile-name-form";
import { AVATAR_MAX_BYTES } from "@/src/lib/constants/avatar.constants";
import type { Role } from "@/src/lib/permissions";
import { toPersianDigits } from "@/src/lib/utils/digits.utils";

const MAX_MEGABYTES = AVATAR_MAX_BYTES / (1024 * 1024);

type NameValues = { firstName: string; lastName: string };

type ProfileSettingsViewProps = {
  initialValues: NameValues;
  /** Shown when both name fields are empty. */
  fallbackName: string;
  email: string;
  role: Role;
  initialImage: string | null;
};

type SectionCardProps = {
  titleId: string;
  title: string;
  description: string;
  children: ReactNode;
};

function SectionCard({ titleId, title, description, children }: SectionCardProps) {
  return (
    <section
      aria-labelledby={titleId}
      className="flex w-full min-w-0 flex-col gap-4 rounded-card border border-border bg-surface p-card shadow-card"
    >
      <div className="flex min-w-0 flex-col gap-1 border-b border-rule-line pb-3 text-start">
        <h2 id={titleId} className="text-title-lg text-foreground">
          {title}
        </h2>
        <p className="break-words text-body-sm text-muted-foreground">
          {description}
        </p>
      </div>
      {children}
    </section>
  );
}

/**
 * The profile settings page: the live identity card on one side, the avatar,
 * name and account sections on the other. It owns only the preview state that
 * links the forms to the card; uploads and saves stay in the forms.
 */
export default function ProfileSettingsView({
  initialValues,
  fallbackName,
  email,
  role,
  initialImage,
}: ProfileSettingsViewProps) {
  const reduceMotion = useReducedMotion();
  const [values, setValues] = useState(initialValues);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [image, setImage] = useState<string | null>(initialImage);

  const liveName =
    `${values.firstName} ${values.lastName}`.trim() || fallbackName;
  // A selected file wins: it updates the preview before the upload starts.
  const previewImage = previewUrl ?? image;

  function entrance(index: number) {
    return {
      initial: reduceMotion ? false : { opacity: 0, y: 8 },
      animate: { opacity: 1, y: 0 },
      transition: reduceMotion
        ? { duration: 0 }
        : { duration: 0.3, delay: index * 0.06, ease: "easeOut" as const },
    };
  }

  return (
    <div className="grid min-w-0 grid-cols-1 items-start gap-grid lg:grid-cols-3">
      <m.div
        {...entrance(0)}
        className="min-w-0 lg:sticky lg:top-20 lg:col-span-1"
      >
        <ProfileIdentityCard
          name={liveName}
          email={email}
          role={role}
          image={previewImage}
        />
      </m.div>

      <div className="flex min-w-0 flex-col gap-grid lg:col-span-2">
        <m.div {...entrance(1)} className="min-w-0">
          <SectionCard
            titleId="avatar-settings-title"
            title="تصویر پروفایل"
            description={`یک تصویر مربعی، حداکثر ${toPersianDigits(String(MAX_MEGABYTES))} مگابایت. بدون تصویر، حرف اول نام نمایش داده می‌شود.`}
          >
            <AvatarForm
              initialImage={initialImage}
              displayName={liveName}
              onPreviewChange={setPreviewUrl}
              onImageChange={setImage}
            />
          </SectionCard>
        </m.div>

        <m.div {...entrance(2)} className="min-w-0">
          <SectionCard
            titleId="name-settings-title"
            title="نام نمایشی"
            description="این نام کنار نوشته‌ها و نظرهای شما نمایش داده می‌شود."
          >
            <ProfileNameForm
              initialValues={initialValues}
              onValuesChange={setValues}
            />
          </SectionCard>
        </m.div>

        <m.div {...entrance(3)} className="min-w-0">
          <ProfileAccountCard email={email} role={role} />
        </m.div>
      </div>
    </div>
  );
}
