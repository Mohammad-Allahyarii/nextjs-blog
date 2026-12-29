"use client";

import { useSyncExternalStore } from "react";

import CheckIcon from "@/src/components/icons/check-icon";
import {
  getAutosaveBadgeServerSnapshot,
  getAutosaveBadgeSnapshot,
  subscribeAutosaveBadge,
} from "@/src/lib/utils/autosave-badge.utils";
import { cn } from "@/src/lib/utils/ui.utils";

const FULL_LABEL = "ذخیره‌ی خودکار پیش‌نویس فعال است";
const SHORT_LABEL = "ذخیره‌ی خودکار";

type AutosaveBadgeProps = {
  className?: string;
};

/**
 * Shown in the dashboard topbar only while the editor on screen runs draft
 * autosave and has no failed or conflicting save. The short label keeps the
 * mobile topbar from overflowing.
 */
export default function AutosaveBadge({ className }: AutosaveBadgeProps) {
  const active = useSyncExternalStore(
    subscribeAutosaveBadge,
    getAutosaveBadgeSnapshot,
    getAutosaveBadgeServerSnapshot,
  );

  if (!active) return null;

  return (
    <span
      className={cn(
        "inline-flex min-w-0 items-center gap-1.5 rounded-chip bg-primary-soft px-2.5 py-1 text-label-sm text-primary-soft-foreground",
        className,
      )}
    >
      <CheckIcon className="size-3.5 shrink-0" />
      <span className="min-w-0 truncate">
        <span className="hidden lg:inline">{FULL_LABEL}</span>
        <span className="lg:hidden">{SHORT_LABEL}</span>
      </span>
    </span>
  );
}
