"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useSyncExternalStore } from "react";

import { ButtonLink } from "@/src/components/common/Button";
import IconButton from "@/src/components/common/IconButton";
import Icon from "@/src/components/icons/icon";
import AutosaveBadge from "@/src/components/dashboard/layout/autosave-badge";
import Avatar from "@/src/components/ui/avatar";
import ThemeToggle from "@/src/components/ui/theme-toggle";
import { MORE_SHEET_ID } from "@/src/components/dashboard/layout/more-sheet";
import { DASHBOARD_PROFILE_PATH } from "@/src/lib/constants/dashboard.constants";
import { BLOG_NAME } from "@/src/lib/constants/initial.constants";
import {
  getDashboardMoreSheetServerSnapshot,
  getDashboardMoreSheetSnapshot,
  setDashboardMoreSheetOpen,
  subscribeDashboardMoreSheet,
} from "@/src/lib/utils/dashboard-more-sheet.utils";

const PROFILE_LABEL = "تنظیمات پروفایل";

type MobileShellProps = {
  userName: string;
  userImage: string | null;
  notifications: ReactNode;
};

export default function MobileShell({
  userName,
  userImage,
  notifications,
}: MobileShellProps) {
  const sheetOpen = useSyncExternalStore(
    subscribeDashboardMoreSheet,
    getDashboardMoreSheetSnapshot,
    getDashboardMoreSheetServerSnapshot,
  );

  return (
    <header className="sticky top-0 z-30 flex min-h-topbar items-center justify-between gap-2 border-b border-border bg-surface px-5 pt-safe lg:hidden">
      <div className="flex min-w-0 items-center gap-2">
        <IconButton
          label="باز کردن منوی پیشخوان"
          variant="outline"
          size="icon"
          aria-haspopup="dialog"
          aria-expanded={sheetOpen}
          aria-controls={MORE_SHEET_ID}
          onClick={() => setDashboardMoreSheetOpen(true)}
          className="shrink-0"
        >
          <Icon name="menu" />
        </IconButton>
        <Link
          href="/"
          className="focus-ring motion-fast inline-flex min-h-11 min-w-0 items-center gap-2 rounded-control px-1 text-foreground hover:text-primary"
        >
          <span
            aria-hidden="true"
            className="size-2.5 shrink-0 rounded-chip bg-primary"
          />
          <span className="truncate text-title-lg">{BLOG_NAME}</span>
        </Link>
        <AutosaveBadge />
      </div>
      <div className="flex shrink-0 items-center gap-1">
        {notifications}
        <ThemeToggle />
        <ButtonLink
          href={DASHBOARD_PROFILE_PATH}
          variant="ghost"
          size="icon"
          aria-label={PROFILE_LABEL}
          className="rounded-full hover:bg-surface-muted"
        >
          <Avatar name={userName} src={userImage} size="sm" />
        </ButtonLink>
      </div>
    </header>
  );
}
