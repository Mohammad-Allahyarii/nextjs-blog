import type { ReactNode } from "react";
import Link from "next/link";
import Avatar from "@/src/components/ui/avatar";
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
    <header className="sticky top-0 z-20 hidden h-topbar items-center justify-end gap-4 border-b border-border bg-surface px-gutter lg:flex">
      <div className="flex items-center gap-2">
        {notifications}
        <ThemeToggle />
        <Link
          href="/dashboard/settings/profile"
          aria-label="تنظیمات پروفایل"
          className="focus-ring motion-fast inline-flex size-10 items-center justify-center rounded-control border border-border bg-surface hover:border-primary"
        >
          <Avatar name={userName} src={userImage} size="sm" />
        </Link>
      </div>
    </header>
  );
}
