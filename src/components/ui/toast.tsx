"use client";

import type { ReactNode } from "react";
import {
  Toaster,
  toast as sonnerToast,
  type ExternalToast,
  type ToastClassnames,
} from "sonner";

export type ToastVariant = "success" | "danger" | "info";

export type ToastInput = {
  title: string;
  description?: string;
  variant?: ToastVariant;
};

type ToastContextValue = {
  toast: (input: ToastInput) => void;
};

// The system was auto-dismissing after this delay; Sonner expects milliseconds.
const AUTO_DISMISS_MS = 5000;

// Only the surface and its contents move here: Sonner still owns placement,
// stacking and motion, so no position, transition or animation classes appear.
const TOAST_CLASSNAMES: ToastClassnames = {
  toast:
    "flex w-full max-w-sm items-start gap-3 rounded-card border bg-surface p-3 shadow-card-hover [&>[data-content]]:flex [&>[data-content]]:min-w-0 [&>[data-content]]:flex-1 [&>[data-content]]:flex-col [&>[data-content]]:gap-0.5 [&>[data-content]]:text-start",
  title: "text-body-sm font-medium text-foreground",
  description: "text-body-sm text-muted-foreground",
  closeButton:
    "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap font-medium select-none rounded-control focus-ring motion-fast active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 aria-busy:cursor-progress [&_svg]:pointer-events-none [&_svg]:shrink-0 text-muted-foreground hover:bg-surface-muted hover:text-foreground size-9 text-body-sm [&_svg]:size-4",
  success: "border-success/40",
  error: "border-danger/40",
  info: "border-primary/40",
};

// "danger" is the destructive variant of this API, so it uses Sonner's error.
const VARIANT_TOAST: Record<ToastVariant, typeof sonnerToast.success> = {
  success: sonnerToast.success,
  danger: sonnerToast.error,
  info: sonnerToast.info,
};

const toastApi: ToastContextValue = {
  toast: (input) => {
    const options: ExternalToast = { duration: AUTO_DISMISS_MS };

    if (input.description !== undefined) {
      options.description = input.description;
    }

    const show = input.variant ? VARIANT_TOAST[input.variant] : sonnerToast;
    show(input.title, options);
  },
};

export function useToast(): ToastContextValue {
  return toastApi;
}

export function ToastProvider({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <>
      {children}
      {/* The old container was pinned to the bottom edge, horizontally centered,
          with 16px of padding, so the same spot is kept here. */}
      <Toaster
        dir="rtl"
        position="bottom-center"
        offset={16}
        mobileOffset={16}
        containerAriaLabel="اعلان‌ها"
        className={className}
        toastOptions={{
          unstyled: true,
          closeButton: true,
          closeButtonAriaLabel: "بستن اعلان",
          classNames: TOAST_CLASSNAMES,
        }}
      />
    </>
  );
}
