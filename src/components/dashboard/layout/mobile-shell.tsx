import type { ReactNode } from "react";
import Link from "next/link";
import Avatar from "@/src/components/ui/avatar";
import ThemeToggle from "@/src/components/ui/theme-toggle";
import { BLOG_NAME } from "@/src/lib/constants/initial.constants";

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
  return (
    <header className="sticky top-0 z-30 flex min-h-14 items-center justify-between gap-2 border-b border-border bg-surface/90 px-4 pt-[env(safe-area-inset-top)] backdrop-blur-xl lg:hidden">
      <p className="truncate text-headline-sm font-bold text-foreground">
        {BLOG_NAME}
      </p>
      <div className="flex items-center gap-1">
        {notifications}
        <ThemeToggle />
        <Link
          href="/dashboard/settings/profile"
          aria-label="تنظیمات پروفایل"
          className="focus-ring motion-fast inline-flex rounded-chip hover:ring-2 hover:ring-primary-soft"
        >
          <Avatar name={userName} src={userImage} size="sm" />
        </Link>
      </div>
    </header>
  );
}
