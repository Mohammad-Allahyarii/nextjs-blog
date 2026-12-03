"use client";

import { Toaster, type ToastClassnames } from "sonner";

// Only the surface and its contents move here: Sonner still owns placement,
// stacking and motion, so no position, transition or animation classes appear.
const TOAST_CLASSNAMES: ToastClassnames = {
  toast:
    "flex w-full max-w-sm items-center gap-3 rounded-card border bg-surface p-3 shadow-card-hover [&>[data-content]]:flex [&>[data-content]]:min-w-0 [&>[data-content]]:flex-1 [&>[data-content]]:flex-col [&>[data-content]]:gap-0.5 [&>[data-content]]:text-start",
  title: "text-body-sm font-medium text-foreground",
  description: "text-body-sm text-muted-foreground",
  closeButton:
    "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap font-medium select-none rounded-control focus-ring motion-fast active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 aria-busy:cursor-progress [&_svg]:pointer-events-none [&_svg]:shrink-0 text-muted-foreground hover:bg-surface-muted hover:text-foreground size-9 text-body-sm [&_svg]:size-4",
  success: "border-success/40",
  error: "border-danger/40",
  info: "border-primary/40",
};

// Rendered once at the app root, so every route can show a toast.
export function AppToaster() {
  return (
    <Toaster
      dir="rtl"
      position="bottom-right"
      offset={16}
      mobileOffset={16}
      containerAriaLabel="اعلان‌ها"
      toastOptions={{
        unstyled: true,
        closeButton: true,
        closeButtonAriaLabel: "بستن اعلان",
        classNames: TOAST_CLASSNAMES,
      }}
    />
  );
}
