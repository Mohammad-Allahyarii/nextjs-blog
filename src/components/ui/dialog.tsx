"use client";

import {
  useEffect,
  useId,
  useRef,
  type MouseEvent,
  type ReactNode,
} from "react";
import { Button } from "@/src/components/common/Button";
import CloseIcon from "@/src/components/icons/close-icon";
import { cn } from "@/src/lib/utils/ui.utils";

type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  /** Optional icon shown before the title, for example a warning sign. */
  icon?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  className?: string;
};

export default function Dialog({
  open,
  onClose,
  title,
  description,
  icon,
  children,
  footer,
  className,
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const descriptionId = useId();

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

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  // Every close path runs through the native close event, so focus always
  // returns to the trigger before the parent clears its open state.
  function handleClose() {
    previousFocusRef.current?.focus();
    onClose();
  }

  function requestClose() {
    if (dialogRef.current?.open) {
      dialogRef.current.close();
      return;
    }
    onClose();
  }

  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === dialogRef.current) requestClose();
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={handleClose}
      onClick={handleBackdropClick}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      className={cn(
        "m-auto max-h-sheet-max w-11/12 max-w-lg overflow-hidden rounded-card border border-border bg-surface p-0 text-foreground shadow-card-hover open:flex open:flex-col",
        "backdrop:bg-foreground/40",
        className,
      )}
    >
      <div className="relative flex min-h-0 flex-1 flex-col gap-5 p-card">
        <header className="flex shrink-0 items-start gap-3 pe-14">
          {icon !== undefined ? (
            <span className="shrink-0">{icon}</span>
          ) : null}
          <div className="flex min-w-0 flex-1 flex-col gap-1.5 text-start">
            <h2 id={titleId} className="text-title-lg text-foreground">
              {title}
            </h2>
            {description ? (
              <p
                id={descriptionId}
                className="text-body-md text-muted-foreground"
              >
                {description}
              </p>
            ) : null}
          </div>
        </header>

        <Button
          variant="ghost"
          size="icon"
          aria-label="بستن"
          onClick={requestClose}
          className="absolute end-3 top-3"
        >
          <CloseIcon />
        </Button>

        {children ? (
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            {children}
          </div>
        ) : null}

        {footer ? (
          <div className="flex shrink-0 flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            {footer}
          </div>
        ) : null}
      </div>
    </dialog>
  );
}
