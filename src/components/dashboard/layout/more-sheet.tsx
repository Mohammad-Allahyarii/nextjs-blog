"use client";

import {
  useEffect,
  useId,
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

const SHEET_CLASS =
  "fixed bottom-0 top-auto start-0 end-0 m-0 w-full max-w-none rounded-t-card border-0 border-t border-border bg-surface p-0 text-foreground shadow-card-hover backdrop:bg-foreground/20 backdrop:backdrop-blur-sm lg:hidden";

const CLOSE_BUTTON_CLASS =
  "focus-ring motion-fast grid size-9 place-items-center rounded-control text-muted-foreground hover:bg-surface-muted hover:text-foreground";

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
  const titleId = useId();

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
      aria-labelledby={titleId}
      className={SHEET_CLASS}
    >
      <div onClick={handleContentClick} className="flex flex-col">
        <div className="flex justify-center pt-2">
          <span
            aria-hidden="true"
            className="h-1 w-10 rounded-chip bg-border"
          />
        </div>

        <div className="flex items-center justify-between gap-2 px-4 pb-2 pt-1">
          <h2 id={titleId} className="text-headline-sm text-foreground">
            بیشتر
          </h2>
          <button
            type="button"
            aria-label="بستن منو"
            onClick={() => dialogRef.current?.close()}
            className={CLOSE_BUTTON_CLASS}
          >
            <CloseIcon className="size-5" />
          </button>
        </div>

        <div className="max-h-[70dvh] overflow-y-auto px-2 pb-4">
          <NavList groups={groups} label="منوی بیشتر" badgeCounts={badgeCounts} />
        </div>

        <div className="border-t border-border px-4 py-3">{userCard}</div>
      </div>
    </dialog>
  );
}
