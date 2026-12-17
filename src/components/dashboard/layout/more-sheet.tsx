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
import type { NavGroup } from "@/src/lib/constants/dashboard.constants";
import type { NavBadgeCounts } from "@/src/lib/types/dashboardUi.types";

type MoreSheetProps = {
  open: boolean;
  onClose: () => void;
  groups: NavGroup[];
  badgeCounts?: NavBadgeCounts;
  userCard: ReactNode;
};

const PROFILE_HREF = "/dashboard/settings/profile";

const SHEET_CLASS =
  "fixed bottom-[calc(10px+env(safe-area-inset-bottom))] start-[10px] end-[10px] top-auto m-0 w-auto max-h-[85dvh] max-w-none overflow-hidden rounded-[28px] border border-border bg-surface p-0 text-foreground shadow-card-hover open:flex flex-col backdrop:bg-foreground/20 backdrop:backdrop-blur-sm lg:hidden";

const CLOSE_BUTTON_CLASS =
  "focus-ring motion-fast sr-only focus-visible:not-sr-only focus-visible:absolute focus-visible:end-3 focus-visible:top-3 focus-visible:z-10 focus-visible:grid focus-visible:size-9 focus-visible:place-items-center focus-visible:rounded-control focus-visible:bg-surface-muted focus-visible:text-foreground";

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
 * The "more" bottom sheet of the dashboard bar. It sits on a native dialog,
 * which gives the focus trap and Escape handling of a modal window.
 */
export default function MoreSheet({
  open,
  onClose,
  groups,
  badgeCounts,
  userCard,
}: MoreSheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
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
      data-bottom-sheet=""
      onClose={handleClose}
      onCancel={handleCancel}
      onClick={handleBackdropClick}
      aria-label="بیشتر"
      className={SHEET_CLASS}
    >
      <div onClick={handleContentClick} className="flex min-h-0 flex-1 flex-col">
        <div className="flex shrink-0 justify-center pt-2">
          <span
            aria-hidden="true"
            className="h-1 w-10 rounded-chip bg-border"
          />
        </div>

        <button
          type="button"
          aria-label="بستن منو"
          onClick={() => dialogRef.current?.close()}
          className={CLOSE_BUTTON_CLASS}
        >
          <CloseIcon className="size-5" />
        </button>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="px-3 pt-1">{userCard}</div>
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
