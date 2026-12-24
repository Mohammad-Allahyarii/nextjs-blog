"use client";

import { useEffect, useRef } from "react";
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
  const headerRef = useRef<HTMLElement>(null);

  // The bar can wrap on narrow screens, so the sticky editor toolbar below it
  // reads its real height instead of a fixed offset.
  useEffect(() => {
    const header = headerRef.current;
    if (header === null) return;

    const form = header.closest("form");
    if (!(form instanceof HTMLFormElement)) return;

    const observedHeader: HTMLElement = header;
    const targetForm: HTMLFormElement = form;

    function updateHeight() {
      targetForm.style.setProperty(
        "--post-action-bar-height",
        `${Math.ceil(observedHeader.getBoundingClientRect().height)}px`,
      );
    }

    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(observedHeader);

    return () => {
      observer.disconnect();
      targetForm.style.removeProperty("--post-action-bar-height");
    };
  }, []);

  return (
    <header
      ref={headerRef}
      className="sticky top-topbar z-20 -mx-gutter flex min-h-topbar flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-notebook px-gutter py-2"
    >
      <nav aria-label={BREADCRUMB_LABEL} className="min-w-0">
        <div className="flex min-w-0 items-center gap-1.5 text-label-md">
          <Link
            href={POSTS_PATH}
            className="focus-ring motion-fast inline-flex min-h-9 shrink-0 items-center gap-1 rounded-control px-2 text-muted-foreground hover:bg-surface-muted hover:text-foreground"
          >
            <ChevronIcon direction="start" className="size-4 shrink-0" />
            <span className="truncate">{BREADCRUMB_ROOT_LABEL}</span>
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
