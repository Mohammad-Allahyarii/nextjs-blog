"use client";

import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type ComponentType,
} from "react";

import { cn } from "@/src/lib/utils/ui.utils";

export type BottomNavItem = {
  key: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  /** A link target, or undefined for a button item. */
  href?: string;
  onClick?: () => void;
  /** Marks the item that belongs to the current page. */
  active?: boolean;
  ariaCurrent?: "page" | "true";
  /** The raised primary action in the middle column. */
  primary?: boolean;
  /** Shows a small dot on the icon corner. */
  dot?: boolean;
  /** Screen-reader text that goes with the dot. */
  dotLabel?: string;
  ariaHaspopup?: "dialog" | "menu";
  ariaExpanded?: boolean;
};

type BottomNavProps = {
  label: string;
  items: readonly BottomNavItem[];
  /** Changes on every route change, so the bar comes back into view. */
  routeKey?: string;
  /** Public pages hide the bar while scrolling down; the dashboard keeps it. */
  hideOnScroll?: boolean;
  className?: string;
};

// Floating solid bar: 20px inset from each inline edge, 20px plus the safe area
// from the bottom, 68px tall with 6px padding, one border and the hover shadow.
const BAR_CLASS =
  "fixed start-5 end-5 bottom-[calc(20px+env(safe-area-inset-bottom))] z-40 h-bottom-bar rounded-card border border-border bg-surface p-1.5 shadow-card-hover transition-[translate,opacity] duration-300 ease-out data-[hidden=true]:pointer-events-none data-[hidden=true]:translate-y-[calc(100%+24px)] data-[hidden=true]:opacity-0";

const ITEM_CLASS =
  "focus-ring motion-fast relative z-10 flex h-full min-h-11 min-w-11 flex-col items-center justify-center gap-0.5 rounded-control px-1 active:scale-[0.92]";

const PRIMARY_CLASS =
  "focus-ring motion-fast relative z-10 grid size-13.5 place-items-center justify-self-center rounded-chip bg-primary text-on-primary active:scale-[0.92]";

// A pointer or a finger inside one of these means the reader is typing, and a
// bar over the field would cover it.
function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;

  return (
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.isContentEditable
  );
}

export default function BottomNav({
  label,
  items,
  routeKey,
  hideOnScroll = true,
  className,
}: BottomNavProps) {
  const barRef = useRef<HTMLElement>(null);
  const lastScrollY = useRef(0);
  // Accumulated delta since the last threshold-crossing, so slow scroll is detected.
  const accumulatedDelta = useRef(0);
  // The route the scroll state belongs to: a new page starts with the bar in
  // view without an effect that resets the state.
  const [scrollState, setScrollState] = useState<{
    routeKey: string | undefined;
    hidden: boolean;
  }>({ routeKey: undefined, hidden: false });
  const [editing, setEditing] = useState(false);
  const [focusedInside, setFocusedInside] = useState(false);

  // Hide while the page moves down, show while it moves up, and always show at
  // the top or the end of the page where the bar has nowhere to hide for.
  useEffect(() => {
    if (!hideOnScroll) return;

    lastScrollY.current = window.scrollY;
    accumulatedDelta.current = 0;

    function handleScroll() {
      // Clamp to the valid range so iOS overscroll does not flip the direction.
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const clampedY = Math.max(0, Math.min(window.scrollY, maxScroll));
      const overscrollDelta = Math.abs(window.scrollY - clampedY);
      if (overscrollDelta > 0) {
        accumulatedDelta.current += overscrollDelta;
      }

      const y = clampedY;
      const delta = y - lastScrollY.current;

      // Accumulate small deltas so slow scrolling is still detected.
      accumulatedDelta.current += Math.abs(delta);

      const atTop = y <= 24;
      const atBottom =
        window.innerHeight + y >= document.documentElement.scrollHeight - 24;
      if (atTop || atBottom) {
        setScrollState({ routeKey, hidden: false });
        accumulatedDelta.current = 0;
        lastScrollY.current = y;
        return;
      }

      // Only update the stored position and state when the movement reaches
      // the threshold (or a top/bottom zone applies).
      if (accumulatedDelta.current < 4) {
        return;
      }

      accumulatedDelta.current = 0;
      lastScrollY.current = y;
      setScrollState({ routeKey, hidden: delta > 0 });
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [routeKey, hideOnScroll]);

  useEffect(() => {
    function handleFocusIn(event: FocusEvent) {
      const target = event.target;
      setEditing(isEditableTarget(target));
      setFocusedInside(
        target instanceof Node && barRef.current?.contains(target) === true,
      );
    }

    function handleFocusOut(event: FocusEvent) {
      const next = event.relatedTarget;
      setEditing(isEditableTarget(next));
      setFocusedInside(
        next instanceof Node && barRef.current?.contains(next) === true,
      );
    }

    document.addEventListener("focusin", handleFocusIn);
    document.addEventListener("focusout", handleFocusOut);

    return () => {
      document.removeEventListener("focusin", handleFocusIn);
      document.removeEventListener("focusout", handleFocusOut);
    };
  }, []);

  const hiddenByScroll =
    hideOnScroll && scrollState.routeKey === routeKey && scrollState.hidden;
  const isHidden = editing || (hiddenByScroll && !focusedInside);

  // The center action has no pill: its own ring marks the active state.
  const primaryActive = items.some((item) => item.primary && item.active);
  const activeIndex = primaryActive
    ? -1
    : items.findIndex((item) => item.active);
  const columnWidth = items.length > 0 ? 100 / items.length : 0;

  return (
    <nav
      ref={barRef}
      aria-label={label}
      data-hidden={isHidden ? "true" : "false"}
      className={cn(BAR_CLASS, className)}
    >
      <div
        className="relative grid h-full items-center"
        style={{
          gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))`,
        }}
      >
        {activeIndex >= 0 ? (
          <span
            aria-hidden="true"
            data-bottom-nav-pill=""
            className="pointer-events-none absolute top-0 z-0 h-13.5 rounded-chip bg-primary-soft"
            style={{
              insetInlineStart: `${activeIndex * columnWidth}%`,
              width: `${columnWidth}%`,
              transition: "inset-inline-start 450ms cubic-bezier(0.34, 1.35, 0.5, 1)",
            }}
          />
        ) : null}

        {items.map((item) => {
          const Icon = item.icon;
          const active = item.active === true;
          const current = active ? (item.ariaCurrent ?? "page") : undefined;

          if (item.primary) {
            return (
              <Link
                key={item.key}
                href={item.href ?? "/"}
                aria-label={item.label}
                aria-current={current}
                className={cn(
                  PRIMARY_CLASS,
                  active && "ring-4 ring-primary-soft",
                )}
              >
                <Icon className="size-5.5 shrink-0" />
              </Link>
            );
          }

          const content = (
            <>
              <span className="relative">
                <Icon className="size-5.5 shrink-0" />
                {item.dot ? (
                  <span
                    aria-hidden="true"
                    className="absolute -top-0.5 -end-0.5 size-2 rounded-chip bg-primary"
                  />
                ) : null}
              </span>
              <span className="text-center text-label-sm leading-tight">
                {item.label}
              </span>
              {item.dot && item.dotLabel ? (
                <span className="sr-only">{item.dotLabel}</span>
              ) : null}
            </>
          );

          const itemClass = cn(
            ITEM_CLASS,
            active
              ? "text-primary-soft-foreground"
              : "text-muted-foreground hover:text-primary",
          );

          if (item.href !== undefined) {
            return (
              <Link
                key={item.key}
                href={item.href}
                aria-current={current}
                className={itemClass}
              >
                {content}
              </Link>
            );
          }

          return (
            <button
              key={item.key}
              type="button"
              onClick={item.onClick}
              aria-haspopup={item.ariaHaspopup}
              aria-expanded={item.ariaExpanded}
              className={itemClass}
            >
              {content}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
