import type { ReactNode } from "react";
import Link from "next/link";
import Avatar from "@/src/components/ui/avatar";
import Badge from "@/src/components/ui/badge";
import ThemeToggle from "@/src/components/ui/theme-toggle";

type TopbarProps = {
  userName: string;
  userImage: string | null;
  notifications: ReactNode;
};

export default function Topbar({
  userName,
  userImage,
  notifications,
}: TopbarProps) {
  return (
    <header className="sticky top-0 z-20 hidden h-16 items-center justify-between gap-4 border-b border-border bg-surface/80 px-gutter backdrop-blur-xl lg:flex">
      <Badge variant="neutral">پیش‌نویس خودکار فعال است</Badge>
      <div className="flex items-center gap-2">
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
