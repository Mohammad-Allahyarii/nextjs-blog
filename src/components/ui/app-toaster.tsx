"use client";

import { usePathname } from "next/navigation";
import { Toaster, type ToastClassnames } from "sonner";

import { getToasterMode } from "@/src/lib/utils/toaster.utils";

// Only the surface and its contents move here: Sonner still owns placement,
// stacking and motion, so no position, transition or animation classes appear.
// Every tone keeps the same border; the icon and title carry the status color.
const TOAST_CLASSNAMES: ToastClassnames = {
  toast:
    "flex w-full max-w-sm items-center gap-3 rounded-card border border-border bg-surface p-4 text-foreground shadow-card-hover [&>[data-content]]:flex [&>[data-content]]:min-w-0 [&>[data-content]]:flex-1 [&>[data-content]]:flex-col [&>[data-content]]:gap-0.5 [&>[data-content]]:text-start",
  title: "text-label-lg text-foreground",
  description: "text-body-sm text-muted-foreground",
  closeButton:
    "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap font-medium select-none rounded-control focus-ring motion-fast active:scale-[0.98] motion-reduce:active:scale-100 disabled:pointer-events-none disabled:opacity-50 aria-busy:cursor-progress [&_svg]:pointer-events-none [&_svg]:shrink-0 text-muted-foreground hover:bg-surface-muted hover:text-foreground size-control-xs max-lg:size-control-touch [&_svg]:size-icon-sm",
};

// The offset reads a CSS variable: globals.css raises it with a media query
// only where the floating bottom bar is on screen for that route.
const BAR_OFFSET = "var(--toaster-bar-offset, 16px)";

const TOASTER_MODE_CLASS = {
  public: "toaster-public",
  dashboard: "toaster-dashboard",
  plain: undefined,
} as const;

function ToasterBase({ modeClass }: { modeClass?: string }) {
  return (
    <Toaster
      dir="rtl"
      position="bottom-right"
      className={modeClass}
      offset={BAR_OFFSET}
      mobileOffset={BAR_OFFSET}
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

// usePathname() suspends while the page prerenders, so the root layout wraps
// this in a Suspense boundary with AppToasterFallback.
export function AppToaster() {
  const pathname = usePathname();

  return (
    <ToasterBase modeClass={TOASTER_MODE_CLASS[getToasterMode(pathname)]} />
  );
}

/** The prerendered stand-in: same toaster, plain 16px offset. */
export function AppToasterFallback() {
  return <ToasterBase />;
}
