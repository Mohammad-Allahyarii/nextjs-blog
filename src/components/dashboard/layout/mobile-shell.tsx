"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useSyncExternalStore } from "react";

import Icon from "@/src/components/icons/icon";
import Avatar from "@/src/components/ui/avatar";
import ThemeToggle from "@/src/components/ui/theme-toggle";
import { MORE_SHEET_ID } from "@/src/components/dashboard/layout/more-sheet";
import { BLOG_NAME } from "@/src/lib/constants/initial.constants";
import {
  getDashboardMoreSheetServerSnapshot,
  getDashboardMoreSheetSnapshot,
  setDashboardMoreSheetOpen,
  subscribeDashboardMoreSheet,
} from "@/src/lib/utils/dashboard-more-sheet.utils";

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
    <header className="sticky top-0 z-30 flex min-h-topbar items-center justify-between gap-2 border-b border-border bg-surface px-5 pt-[env(safe-area-inset-top)] lg:hidden">
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          aria-label="باز کردن منوی پیشخوان"
          aria-haspopup="dialog"
          aria-expanded={sheetOpen}
          aria-controls={MORE_SHEET_ID}
          onClick={() => setDashboardMoreSheetOpen(true)}
          className="focus-ring motion-fast grid size-11 shrink-0 place-items-center rounded-control border border-border bg-surface text-foreground hover:border-primary hover:text-primary"
        >
          <Icon name="menu" className="size-5" />
        </button>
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
      </div>
      <div className="flex shrink-0 items-center gap-1">
        {notifications}
        <ThemeToggle />
        <Link
          href="/dashboard/settings/profile"
          aria-label="تنظیمات پروفایل"
          className="focus-ring motion-fast inline-flex size-11 items-center justify-center rounded-control border border-border bg-surface hover:border-primary"
        >
          <Avatar name={userName} src={userImage} size="sm" />
        </Link>
      </div>
    </header>
  );
}
