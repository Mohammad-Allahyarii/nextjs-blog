"use client";

import Link from "next/link";
import Avatar from "@/src/components/ui/avatar";
import IconButton from "@/src/components/dashboard/layout/icon-button";
import { authClient } from "@/src/lib/auth-client";
import { DASHBOARD_PROFILE_PATH } from "@/src/lib/constants/dashboard.constants";
import type { Role } from "@/src/lib/permissions";
import { roleLabels } from "@/src/lib/types/user.types";
import { useRouter } from "@bprogress/next/app";

export type ShellUser = { name: string; image?: string | null; role: Role };

type UserCardProps = {
  user: ShellUser;
  /** The sheet shows information only; the sidebar user card links to profile. */
  variant?: "sidebar" | "sheet";
};

const PROFILE_LABEL = "تنظیمات پروفایل";

export default function UserCard({
  user,
  variant = "sidebar",
}: UserCardProps) {
  const router = useRouter();

  async function handleLogout() {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          router.push("/auth");
          // A refresh is not a route change, so it must not show the bar.
          router.refresh({ showProgress: false });
        },
      },
    });
  }

  const identity = (
    <>
      <Avatar name={user.name} src={user.image} size="sm" />
      <div className="flex min-w-0 flex-col">
        <span dir="auto" className="truncate text-label-md text-foreground">
          {user.name}
        </span>
        <span className="truncate text-label-sm text-subtle-foreground">
          {roleLabels[user.role]}
        </span>
      </div>
    </>
  );

  return (
    <div className="flex items-center justify-between gap-1 rounded-card p-1">
      {variant === "sheet" ? (
        <div className="flex min-w-0 flex-1 items-center gap-2 rounded-control p-1">
          {identity}
        </div>
      ) : (
        <Link
          href={DASHBOARD_PROFILE_PATH}
          aria-label={PROFILE_LABEL}
          className="focus-ring motion-fast flex min-w-0 flex-1 items-center gap-2 rounded-control p-1 hover:bg-surface-muted"
        >
          {identity}
        </Link>
      )}
      <IconButton
        onClick={handleLogout}
        icon="logout"
        label="خروج"
        className="shrink-0 hover:text-danger"
      />
    </div>
  );
}
