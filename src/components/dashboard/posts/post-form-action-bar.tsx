"use client";

import Link from "next/link";

import { Button } from "@/src/components/common/Button";
import { POSTS_PATH } from "@/src/lib/constants/post-routes.constants";
import type { PostSaveIntent } from "@/src/lib/post-status";

const BREADCRUMB_LABEL = "مسیر صفحه";
const BREADCRUMB_ROOT_LABEL = "مقاله‌ها";
const CREATE_LABEL = "نوشته‌ی جدید";
const EDIT_LABEL = "ویرایش مقاله";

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
    <div className="flex flex-wrap items-center justify-between gap-3 bg-surface p-3 rounded-card ">
      <nav aria-label={BREADCRUMB_LABEL} className="min-w-0">
        <div className="flex items-center gap-2 text-body-sm">
          <Link
            href={POSTS_PATH}
            className="truncate rounded-control text-muted-foreground motion-fast hover:text-foreground focus-ring"
          >
            {BREADCRUMB_ROOT_LABEL}
          </Link>
          <span aria-hidden="true" className="text-subtle-foreground">
            /
          </span>
          <span
            aria-current="page"
            className="truncate font-semibold text-foreground"
          >
            {currentLabel}
          </span>
        </div>
      </nav>

      <div className="flex shrink-0 items-center gap-2">
        {showsDraftButton ? (
          <Button
            type="submit"
            name="intent"
            value="draft"
            variant="secondary"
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
          disabled={pending}
          loading={pending && pendingIntent === "submit"}
        >
          {primaryLabel}
        </Button>
      </div>
    </div>
  );
}
