"use client";

import {
  useEffect,
  useRef,
  type MouseEvent,
  type ReactNode,
  type SyntheticEvent,
} from "react";

import CloseIcon from "@/src/components/icons/close-icon";
import NavList from "@/src/components/dashboard/layout/nav-list";
import Badge from "@/src/components/ui/badge";
import { BLOG_NAME } from "@/src/lib/constants/initial.constants";
import type { NavGroup } from "@/src/lib/constants/dashboard.constants";
import type { NavBadgeCounts } from "@/src/lib/types/dashboardUi.types";

type NavDrawerProps = {
  open: boolean;
  onClose: () => void;
  groups: NavGroup[];
  badgeCounts?: NavBadgeCounts;
  userCard: ReactNode;
};

export const DRAWER_ID = "dashboard-drawer";

const PROFILE_HREF = "/dashboard/settings/profile";

const DRAWER_CLASS =
  "fixed inset-y-0 start-0 end-auto m-0 h-dvh w-70 max-w-[85vw] overflow-hidden border-0 border-e border-border bg-surface-notebook p-0 text-foreground shadow-card-hover open:flex open:flex-col backdrop:bg-foreground/40 lg:hidden";

const CLOSE_BUTTON_CLASS =
  "focus-ring motion-fast grid size-11 shrink-0 place-items-center rounded-control text-muted-foreground hover:bg-surface-muted hover:text-foreground";

// The user card already links to the profile page, so the drawer hides that item.
function getDrawerGroups(groups: NavGroup[]): NavGroup[] {
  return groups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => item.href !== PROFILE_HREF),
    }))
    .filter((group) => group.items.length > 0);
}

/**
 * The side drawer of the dashboard mobile shell. It sits on a native dialog,
 * which gives the focus trap and Escape handling of a modal window, and uses
 * the shared dialog[data-drawer] motion styles.
 */
export default function NavDrawer({
  open,
  onClose,
  groups,
  badgeCounts,
  userCard,
}: NavDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const visibleGroups = getDrawerGroups(groups);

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
      id={DRAWER_ID}
      data-drawer=""
      onClose={handleClose}
      onCancel={handleCancel}
      onClick={handleBackdropClick}
      aria-label="بیشتر"
      className={DRAWER_CLASS}
    >
      <div
        onClick={handleContentClick}
        className="flex min-h-0 flex-1 flex-col"
      >
        <div className="flex shrink-0 items-center justify-between gap-2 px-4 pt-4">
          <div className="flex min-w-0 items-center gap-2">
            <span
              aria-hidden="true"
              className="size-2.5 shrink-0 rounded-chip bg-primary"
            />
            <span className="truncate text-title-lg text-foreground">
              {BLOG_NAME}
            </span>
            <Badge variant="info" className="shrink-0">
              تحریریه
            </Badge>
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

        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="px-3 pt-2">{userCard}</div>
          <div aria-hidden="true" className="mx-4 h-px bg-border" />
          <div className="px-4 pb-4 pt-3">
            <NavList
              groups={visibleGroups}
              label="منوی بیشتر"
              badgeCounts={badgeCounts}
            />
          </div>
        </div>
      </div>
    </dialog>
  );
}
