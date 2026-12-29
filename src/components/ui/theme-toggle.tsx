"use client";

import { useTheme } from "next-themes";

import IconButton from "@/src/components/common/IconButton";

const TOGGLE_LABEL = "تغییر پوسته";

const ICON_PROPS = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: "false" as const,
};

type IconProps = {
  className?: string;
};

export function SunIcon({ className }: IconProps) {
  return (
    <svg {...ICON_PROPS} className={className}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  );
}

export function MoonIcon({ className }: IconProps) {
  return (
    <svg {...ICON_PROPS} className={className}>
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

// One click always flips the theme that is actually on screen. A stored
// "system" value resolves to light or dark, so the first click is correct too.
export function getNextTheme(
  resolvedTheme: string | undefined,
): "light" | "dark" {
  return resolvedTheme === "dark" ? "light" : "dark";
}

export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  function handleToggle() {
    setTheme(getNextTheme(resolvedTheme));
  }

  return (
    <IconButton
      label={TOGGLE_LABEL}
      variant="outline"
      size="icon"
      onClick={handleToggle}
      className="shrink-0"
    >
      {/* Both icons stay in the markup; the root dark class picks one, so the
          first paint is correct and hydration swaps no state. The light icon
          is the moon (switch to dark), the dark icon is the sun. */}
      <MoonIcon className="dark:hidden" />
      <SunIcon className="hidden dark:block" />
    </IconButton>
  );
}
