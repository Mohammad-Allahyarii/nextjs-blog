import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Custom type-scale tokens from src/app/globals.css (--text-<name>).
// Without this list tailwind-merge treats them as text colours and drops the
// colour or the size class when both appear in one cn() call.
// Keep in sync with the type scale in src/app/globals.css.
const FONT_SIZE_TOKENS = [
  "display-lg-mobile",
  "display-lg",
  "headline-xl",
  "headline-lg",
  "headline-md",
  "headline-sm",
  "title-lg",
  "title-md",
  "body-article",
  "body-lg",
  "body-md",
  "body-sm",
  "label-lg",
  "label-md",
  "label-sm",
  "label",
  "display",
] as const;

// Custom control and icon sizes from globals.css (--spacing-control-* and
// --spacing-icon-*). The h and size groups need them, or tailwind-merge treats
// them as unknown classes and cannot drop an overridden height or icon size.
const CONTROL_SIZE_TOKENS = [
  "control-xs",
  "control-sm",
  "control-md",
  "control-touch",
  "icon-sm",
  "icon-md",
  "icon-lg",
] as const;

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: [...FONT_SIZE_TOKENS] }],
      h: [{ h: [...CONTROL_SIZE_TOKENS] }],
      "min-h": [{ "min-h": [...CONTROL_SIZE_TOKENS] }],
      size: [{ size: [...CONTROL_SIZE_TOKENS] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
