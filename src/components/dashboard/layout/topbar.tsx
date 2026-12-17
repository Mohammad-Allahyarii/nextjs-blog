import type { ReactNode } from "react";
import Avatar from "@/src/components/ui/avatar";
import Badge from "@/src/components/ui/badge";
import ThemeToggle from "@/src/components/ui/theme-toggle";
import IconButton from "./icon-button";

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
        <IconButton icon="search" label="جستجو" />
        <ThemeToggle />
        <Avatar name={userName} src={userImage} size="sm" />
      </div>
    </header>
  );
}
