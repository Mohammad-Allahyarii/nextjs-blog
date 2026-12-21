import Link from "next/link";
import type { ReactNode } from "react";

import { ButtonLink } from "@/src/components/common/Button";
import Icon from "@/src/components/icons/icon";
import UserRoleBadge from "@/src/components/dashboard/users/user-role-badge";
import { BLOG_PATH } from "@/src/lib/constants/blog-routes.constants";
import { BLOG_NAME } from "@/src/lib/constants/initial.constants";
import { NEW_POST_PATH } from "@/src/lib/constants/post-routes.constants";
import type { Role } from "@/src/lib/permissions";

type SidebarProps = {
  nav: ReactNode;
  user: ReactNode;
  /** Shows the role badge beside the brand when the layout has it. */
  role?: Role;
};

const SIDE_LINK_CLASS =
  "focus-ring motion-fast flex h-11 items-center gap-3 rounded-control px-3 text-label-md text-muted-foreground hover:bg-surface-muted hover:text-foreground";

export default function Sidebar({ nav, user, role }: SidebarProps) {
  return (
    <aside className="fixed inset-y-0 start-0 z-30 hidden w-sidebar flex-col justify-between border-e border-border bg-surface-notebook p-4 lg:flex">
      <div className="flex min-h-0 flex-col gap-6">
        <div className="flex items-center justify-between gap-2 px-1 pt-1">
          <Link
            href="/"
            className="focus-ring motion-fast inline-flex min-w-0 items-center gap-2 rounded-control text-title-lg text-foreground hover:text-primary"
          >
            <span
              aria-hidden="true"
              className="size-2.5 shrink-0 rounded-chip bg-primary"
            />
            <span className="truncate">{BLOG_NAME}</span>
          </Link>
          {role !== undefined ? (
            <UserRoleBadge role={role} className="shrink-0" />
          ) : null}
        </div>

        <ButtonLink
          href={NEW_POST_PATH}
          variant="primary"
          size="md"
          className="w-full"
        >
          <Icon name="edit_note" className="size-5" />
          <span>نوشته‌ی جدید</span>
        </ButtonLink>

        <div className="min-h-0 overflow-y-auto">{nav}</div>
      </div>

      <div className="flex flex-col gap-3 border-t border-border pt-3">
        <Link href={BLOG_PATH} className={SIDE_LINK_CLASS}>
          <Icon name="auto_stories" className="size-5 shrink-0" />
          <span>مشاهده وبلاگ</span>
        </Link>
        <div>{user}</div>
      </div>
    </aside>
  );
}
