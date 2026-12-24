"use client";

import Link from "next/link";

import { Button, ButtonLink } from "@/src/components/common/Button";
import ChevronIcon from "@/src/components/icons/chevron-icon";
import SettingsIcon from "@/src/components/icons/settings-icon";
import { POSTS_PATH } from "@/src/lib/constants/post-routes.constants";
import type { PostSaveIntent } from "@/src/lib/post-status";

const BREADCRUMB_LABEL = "مسیر صفحه";
const BREADCRUMB_ROOT_LABEL = "مقاله‌ها";
const CREATE_LABEL = "نوشته‌ی جدید";
const EDIT_LABEL = "ویرایش مقاله";
const SETTINGS_LABEL = "رفتن به تنظیمات نوشته";

type PostFormActionBarProps = {
  mode: "create" | "edit";
  showsDraftButton: boolean;
  primaryLabel: string;
  pending: boolean;
  pendingIntent: PostSaveIntent | null;
};

export default function PostFormActionBar({
  mode,
  showsDraftButton,
  primaryLabel,
  pending,
  pendingIntent,
}: PostFormActionBarProps) {
  const currentLabel = mode === "create" ? CREATE_LABEL : EDIT_LABEL;

  return (
    <header className="flex min-h-topbar flex-wrap items-center justify-between gap-2 rounded-card border border-border bg-surface-notebook px-4 py-2 md:px-card">
      <nav aria-label={BREADCRUMB_LABEL} className="min-w-0 max-w-full">
        <div className="flex min-w-0 items-center gap-1.5 text-label-md">
          <Link
            href={POSTS_PATH}
            className="focus-ring motion-fast inline-flex min-h-9 shrink-0 items-center gap-1 rounded-control px-2 text-muted-foreground hover:bg-surface-muted hover:text-foreground"
          >
            <ChevronIcon direction="start" className="size-4 shrink-0" />
            <span className="truncate">{BREADCRUMB_ROOT_LABEL}</span>
          </Link>
          <span aria-hidden="true" className="shrink-0 text-subtle-foreground">
            /
          </span>
          <span
            aria-current="page"
            className="min-w-0 flex-1 truncate font-semibold text-foreground"
          >
            {currentLabel}
          </span>
        </div>
      </nav>

      <div className="ms-auto flex min-w-0 flex-wrap items-center justify-end gap-2">
        {showsDraftButton ? (
          <Button
            type="submit"
            name="intent"
            value="draft"
            variant="secondary"
            size="md"
            disabled={pending}
            loading={pending && pendingIntent === "draft"}
          >
            ذخیره‌ی پیش‌نویس
          </Button>
        ) : null}

        <Button
          type="submit"
          name="intent"
          value="submit"
          size="md"
          disabled={pending}
          loading={pending && pendingIntent === "submit"}
        >
          {primaryLabel}
        </Button>

        <ButtonLink
          href="#post-settings"
          variant="outline"
          size="icon"
          aria-label={SETTINGS_LABEL}
          className="lg:hidden"
        >
          <SettingsIcon className="size-5" />
        </ButtonLink>
      </div>
    </header>
  );
}
