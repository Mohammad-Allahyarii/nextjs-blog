"use client";

import { useTheme } from "next-themes";
import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type FocusEvent as ReactFocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";

import IconButton from "@/src/components/common/IconButton";
import CheckIcon from "@/src/components/icons/check-icon";
import { cn } from "@/src/lib/utils/ui.utils";

export type ThemeOption = "light" | "dark" | "system";

export const THEME_OPTIONS: ReadonlyArray<{
  value: ThemeOption;
  label: string;
}> = [
  { value: "light", label: "روشن" },
  { value: "dark", label: "تیره" },
  { value: "system", label: "سیستم" },
];

const TRIGGER_LABEL = "تغییر پوسته";
const MENU_LABEL = "انتخاب پوسته";

// Server and the first client render both read false, so the button markup
// matches after hydration. React swaps to true right after that.
const subscribeToHydration = () => () => {};
const getHydratedSnapshot = () => true;
const getServerSnapshot = () => false;

// Any missing or unknown stored value falls back to the default theme.
export function normalizeTheme(theme: string | undefined): ThemeOption {
  return theme === "light" || theme === "dark" || theme === "system"
    ? theme
    : "system";
}

// Arrow keys, Home and End move between the menu items and wrap at the ends.
// Any other key leaves the focus where it is.
export function getNextMenuIndex(
  currentIndex: number,
  key: string,
  count: number,
): number | null {
  if (count === 0) return null;

  if (key === "ArrowDown") return (currentIndex + 1) % count;
  if (key === "ArrowUp") return (currentIndex - 1 + count) % count;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;

  return null;
}

type ThemeIconProps = {
  theme: ThemeOption;
  className?: string;
};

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

export function ThemeIcon({ theme, className }: ThemeIconProps) {
  if (theme === "light") {
    return (
      <svg {...ICON_PROPS} className={className}>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
      </svg>
    );
  }

  if (theme === "dark") {
    return (
      <svg {...ICON_PROPS} className={className}>
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
      </svg>
    );
  }

  return (
    <svg {...ICON_PROPS} className={className}>
      <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
      <path d="M8 21h8M12 17v4" />
    </svg>
  );
}

type ThemeToggleProps = {
  /** Extra classes for each menu item, for callers with a touch size rule. */
  menuItemClassName?: string;
};

export default function ThemeToggle({ menuItemClassName }: ThemeToggleProps) {
  const { theme, setTheme } = useTheme();
  const hydrated = useSyncExternalStore(
    subscribeToHydration,
    getHydratedSnapshot,
    getServerSnapshot,
  );
  // The trigger reads the chosen option, not the resolved one, so "system"
  // keeps its own icon even when the operating system is in dark mode.
  const current: ThemeOption = hydrated ? normalizeTheme(theme) : "system";

  const [open, setOpen] = useState(false);
  const menuId = useId();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  function closeMenu(returnFocus: boolean) {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  }

  useEffect(() => {
    if (!open) return;

    const selectedIndex = THEME_OPTIONS.findIndex(
      (option) => option.value === current,
    );
    itemRefs.current[selectedIndex]?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    }

    function handlePointerDown(event: PointerEvent) {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (wrapperRef.current?.contains(target) === true) return;
      setOpen(false);
      triggerRef.current?.focus();
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [open, current]);

  function handleTriggerKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    setOpen(true);
  }

  function handleSelect(value: ThemeOption) {
    setTheme(value);
    closeMenu(true);
  }

  function handleItemKeyDown(
    event: ReactKeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    const nextIndex = getNextMenuIndex(
      index,
      event.key,
      THEME_OPTIONS.length,
    );
    if (nextIndex === null) return;
    event.preventDefault();
    itemRefs.current[nextIndex]?.focus();
  }

  function handleBlur(event: ReactFocusEvent<HTMLDivElement>) {
    const next = event.relatedTarget;
    if (next instanceof Node && wrapperRef.current?.contains(next)) return;
    closeMenu(false);
  }

  return (
    <div ref={wrapperRef} onBlur={handleBlur} className="relative inline-flex">
      <IconButton
        ref={triggerRef}
        label={TRIGGER_LABEL}
        variant="outline"
        size="icon"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((isOpen) => !isOpen)}
        onKeyDown={handleTriggerKeyDown}
        className="shrink-0"
      >
        <ThemeIcon theme={current} />
      </IconButton>

      {/* The menu hangs from the inline-end edge of the trigger and never grows
          past the viewport, so it stays on screen in right-to-left pages. */}
      <div
        id={menuId}
        role="menu"
        aria-label={MENU_LABEL}
        hidden={!open}
        className="absolute end-0 top-full z-50 mt-2 w-44 max-w-[calc(100vw-1rem)] rounded-card border border-border bg-surface p-1 text-foreground shadow-card-hover"
      >
        {THEME_OPTIONS.map((option, index) => {
          const selected = option.value === current;

          return (
            <button
              key={option.value}
              ref={(element) => {
                itemRefs.current[index] = element;
              }}
              type="button"
              role="menuitemradio"
              aria-checked={selected}
              tabIndex={-1}
              onClick={() => handleSelect(option.value)}
              onKeyDown={(event) => handleItemKeyDown(event, index)}
              className={cn(
                "focus-ring motion-fast flex w-full items-center gap-2 rounded-control px-3 py-2 text-start text-label-md",
                menuItemClassName,
                selected
                  ? "bg-primary-soft text-primary-soft-foreground"
                  : "text-foreground hover:bg-surface-muted",
              )}
            >
              <ThemeIcon theme={option.value} className="size-4 shrink-0" />
              <span>{option.label}</span>
              {selected ? (
                <CheckIcon className="ms-auto size-4 shrink-0" />
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
