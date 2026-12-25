"use client";

import { usePathname } from "next/navigation";
import {
  useEffect,
  useRef,
  type MouseEvent,
  type ReactNode,
  type SyntheticEvent,
} from "react";

import CloseIcon from "@/src/components/icons/close-icon";
import NavList from "@/src/components/dashboard/layout/nav-list";
import UserRoleBadge from "@/src/components/dashboard/users/user-role-badge";
import { BLOG_NAME } from "@/src/lib/constants/initial.constants";
import type { NavGroup } from "@/src/lib/constants/dashboard.constants";
import type { Role } from "@/src/lib/permissions";
import type { NavBadgeCounts } from "@/src/lib/types/dashboardUi.types";

type MoreSheetProps = {
  open: boolean;
  onClose: () => void;
  groups: NavGroup[];
  badgeCounts?: NavBadgeCounts;
  userCard: ReactNode;
  role?: Role;
};

export const MORE_SHEET_ID = "dashboard-more-sheet";

const PROFILE_HREF = "/dashboard/settings/profile";

const SHEET_CLASS =
  "fixed inset-x-0 bottom-0 top-auto m-0 max-h-[85dvh] w-full max-w-none overflow-hidden rounded-t-card border-0 border-t border-border bg-surface p-0 text-foreground shadow-card-hover open:flex open:flex-col backdrop:bg-foreground/40 lg:hidden";

const CLOSE_BUTTON_CLASS =
  "focus-ring motion-fast grid size-11 shrink-0 place-items-center rounded-control text-muted-foreground hover:bg-surface-muted hover:text-foreground";

// The user card already links to the profile page, so the sheet hides that item.
function getSheetGroups(groups: NavGroup[]): NavGroup[] {
  return groups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => item.href !== PROFILE_HREF),
    }))
    .filter((group) => group.items.length > 0);
}

/**
 * The "more" bottom sheet of the dashboard mobile shell. It sits on a native
 * dialog, which gives the focus trap and Escape handling of a modal window,
 * and uses the shared dialog[data-bottom-sheet] motion styles.
 */
export default function MoreSheet({
  open,
  onClose,
  groups,
  badgeCounts,
  userCard,
  role,
}: MoreSheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const pathname = usePathname();
  const lastPathnameRef = useRef(pathname);
  const visibleGroups = getSheetGroups(groups);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        previousFocusRef.current =
          document.activeElement instanceof HTMLElement
            ? document.activeElement
            : null;
        dialog.showModal();
      }
      return;
    }

    if (dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  // A navigation from outside the sheet also closes it.
  useEffect(() => {
    if (lastPathnameRef.current === pathname) return;

    lastPathnameRef.current = pathname;
    if (dialogRef.current?.open) dialogRef.current.close();
  }, [pathname]);

  function handleClose() {
    previousFocusRef.current?.focus();
    onClose();
  }

  function handleCancel(event: SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault();
    dialogRef.current?.close();
  }

  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === dialogRef.current) dialogRef.current?.close();
  }

  function handleContentClick(event: MouseEvent<HTMLDivElement>) {
    if (event.target instanceof Element && event.target.closest("a")) {
      dialogRef.current?.close();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      id={MORE_SHEET_ID}
      data-bottom-sheet=""
      onClose={handleClose}
      onCancel={handleCancel}
      onClick={handleBackdropClick}
      aria-label="بیشتر"
      className={SHEET_CLASS}
    >
      <div
        onClick={handleContentClick}
        className="flex min-h-0 flex-1 flex-col"
      >
        <div className="flex shrink-0 justify-center pt-2">
          <span
            aria-hidden="true"
            className="h-1 w-10 rounded-chip bg-border"
          />
        </div>

        <div className="flex shrink-0 items-center justify-between gap-2 px-4 pb-2 pt-1">
          <div className="flex min-w-0 items-center gap-2">
            <span
              aria-hidden="true"
              className="size-2.5 shrink-0 rounded-chip bg-primary"
            />
            <span className="truncate text-title-lg text-foreground">
              {BLOG_NAME}
            </span>
            {role !== undefined ? (
              <UserRoleBadge role={role} className="shrink-0" />
            ) : null}
          </div>
          <button
            type="button"
            aria-label="بستن منو"
            onClick={() => dialogRef.current?.close()}
            className={CLOSE_BUTTON_CLASS}
          >
            <CloseIcon className="size-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto pb-[env(safe-area-inset-bottom)]">
          <div className="px-3">{userCard}</div>
          <div aria-hidden="true" className="mx-4 h-px bg-border" />
          <div className="px-4 pb-4 pt-3">
            <NavList
              groups={visibleGroups}
              label="منوی بیشتر"
              badgeCounts={badgeCounts}
              variant="sheet"
            />
          </div>
        </div>
      </div>
    </dialog>
  );
}
