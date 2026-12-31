"use client";

import Link from "next/link";

import { Button, ButtonLink } from "@/src/components/common/Button";
import ChevronIcon from "@/src/components/icons/chevron-icon";
import SettingsIcon from "@/src/components/icons/settings-icon";
import { POSTS_PATH } from "@/src/lib/constants/post-routes.constants";
import type { PostSaveIntent } from "@/src/lib/post-status";
import type { PostAutosaveIndicator } from "@/src/lib/types/post.types";
import { formatTehranTime } from "@/src/lib/utils/format-date";
import { cn } from "@/src/lib/utils/ui.utils";

const BREADCRUMB_LABEL = "مسیر صفحه";
const BREADCRUMB_ROOT_LABEL = "مقاله‌ها";
const CREATE_LABEL = "نوشته‌ی جدید";
const EDIT_LABEL = "ویرایش مقاله";
const SETTINGS_LABEL = "رفتن به تنظیمات نوشته";
const AUTOSAVE_SAVING_LABEL = "در حال ذخیره…";
const AUTOSAVE_FAILED_LABEL = "ذخیره نشد";
const AUTOSAVE_CONFLICT_LABEL = "ذخیره نشد؛ صفحه را دوباره بارگذاری کنید";

function autosaveLabel(indicator: PostAutosaveIndicator): string {
  if (indicator.state === "saving") return AUTOSAVE_SAVING_LABEL;
  if (indicator.state === "saved") {
    return `ذخیره‌ی خودکار در ${formatTehranTime(indicator.savedAt)}`;
  }
  if (indicator.state === "conflict") return AUTOSAVE_CONFLICT_LABEL;
  if (indicator.state === "error") return AUTOSAVE_FAILED_LABEL;
  return "";
}

type PostFormActionBarProps = {
  mode: "create" | "edit";
  showsDraftButton: boolean;
  primaryLabel: string;
  pending: boolean;
  pendingIntent: PostSaveIntent | null;
  /** Null for a post that cannot be autosaved; idle reserves the empty slot. */
  autosaveIndicator?: PostAutosaveIndicator | null;
};

export default function PostFormActionBar({
  mode,
  showsDraftButton,
  primaryLabel,
  pending,
  pendingIntent,
  autosaveIndicator = null,
}: PostFormActionBarProps) {
  const currentLabel = mode === "create" ? CREATE_LABEL : EDIT_LABEL;
  const autosaveText =
    autosaveIndicator === null ? "" : autosaveLabel(autosaveIndicator);
  const autosaveFailed =
    autosaveIndicator?.state === "error" ||
    autosaveIndicator?.state === "conflict";

  return (
    <header className="flex min-h-topbar flex-wrap items-center justify-between gap-2 rounded-card border border-border bg-surface-notebook px-4 py-2 md:px-card">
      <nav aria-label={BREADCRUMB_LABEL} className="min-w-0 max-w-full">
        <div className="flex min-w-0 items-center gap-1.5 text-label-md">
          <Link
            href={POSTS_PATH}
            className="focus-ring motion-fast inline-flex min-h-control-touch shrink-0 items-center gap-1 rounded-control px-2 text-muted-foreground hover:bg-surface-muted hover:text-foreground lg:min-h-control-sm"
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
        {autosaveIndicator === null ? null : (
          <span
            role="status"
            aria-live="polite"
            aria-atomic="true"
            className={cn(
              "order-last flex min-h-5 w-full items-center justify-end text-end text-label-sm tabular-nums md:order-none md:w-44 md:shrink-0",
              autosaveFailed ? "text-danger" : "text-muted-foreground",
            )}
          >
            {autosaveText}
          </span>
        )}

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

        <ButtonLink
          href="#post-settings"
          variant="outline"
          size="icon"
          aria-label={SETTINGS_LABEL}
          className="lg:hidden"
        >
          <SettingsIcon className="size-5" />
        </ButtonLink>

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
      </div>
    </header>
  );
}
