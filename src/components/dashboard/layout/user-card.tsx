"use client";
import Link from "next/link";
import Avatar from "@/src/components/ui/avatar";
import IconButton from "@/src/components/dashboard/layout/icon-button";
import { authClient } from "@/src/lib/auth-client";
import type { Role } from "@/src/lib/permissions";
import { roleLabels } from "@/src/lib/types/user.types";
import { useRouter } from "@bprogress/next/app";

export type ShellUser = { name: string; image?: string | null; role: Role };

export default function UserCard({ user }: { user: ShellUser }) {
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

  return (
    <div className="flex items-center justify-between gap-2 rounded-card p-2">
      <Link
        href="/dashboard/settings/profile"
        aria-label="تنظیمات پروفایل"
        className="focus-ring motion-fast flex min-w-0 items-center gap-2 rounded-control"
      >
        <Avatar name={user.name} src={user.image} size="sm" />
        <div className="flex min-w-0 flex-col">
          <span
            dir="auto"
            className="truncate text-label-md text-foreground"
          >
            {user.name}
          </span>
          <span className="truncate text-label-sm text-subtle-foreground">
            {roleLabels[user.role]}
          </span>
        </div>
      </Link>
      <IconButton
        onClick={handleLogout}
        icon="logout"
        label="خروج"
        className="hover:text-danger"
      />
    </div>
  );
}
