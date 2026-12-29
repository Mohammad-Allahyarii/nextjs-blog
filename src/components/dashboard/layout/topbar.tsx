import type { ReactNode } from "react";

import { ButtonLink } from "@/src/components/common/Button";
import AutosaveBadge from "@/src/components/dashboard/layout/autosave-badge";
import Avatar from "@/src/components/ui/avatar";
import ThemeToggle from "@/src/components/ui/theme-toggle";
import { DASHBOARD_PROFILE_PATH } from "@/src/lib/constants/dashboard.constants";

const PROFILE_LABEL = "تنظیمات پروفایل";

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
      <AutosaveBadge className="me-auto" />
      <div className="flex items-center gap-2">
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
