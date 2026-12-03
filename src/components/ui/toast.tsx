"use client";

import {
  toast as sonnerToast,
  type ExternalToast,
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
