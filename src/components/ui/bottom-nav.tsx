"use client";

import Link from "next/link";
import {
  animate,
  m,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentType,
  type MouseEvent as ReactMouseEvent,
} from "react";

import {
  MOTION_DURATION,
  MOTION_EASE,
} from "@/src/lib/constants/motion.constants";
import {
  getBottomNavIndicatorKey,
  getBottomNavIndicatorKeyframes,
  isPlainBottomNavClick,
  type BottomNavIndicatorRect,
} from "@/src/lib/utils/bottom-nav.utils";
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
  /** The raised primary action in the middle column. */
  primary?: boolean;
  /** Shows a small dot on the icon corner. */
  dot?: boolean;
  /** Screen-reader text that goes with the dot. */
  dotLabel?: string;
  ariaHaspopup?: "dialog" | "menu";
  ariaExpanded?: boolean;
};

export type BottomNavVariant = "solid" | "glass";

type BottomNavProps = {
  label: string;
  items: readonly BottomNavItem[];
  /** Changes on every route change, so the bar comes back into view. */
  routeKey?: string;
  /** Public pages hide the bar while scrolling down; the dashboard keeps it. */
  hideOnScroll?: boolean;
  /** The approved glass look is an explicit variant for the bottom bars only. */
  variant?: BottomNavVariant;
  className?: string;
};

type PendingTap = {
  key: string;
  routeKey: string | undefined;
};

// Floating pill bar: 20px inset from each inline edge, 20px plus the safe area
// from the bottom, 68px tall. The 6px padding and 1px border give the active
// pill the same 7px gap on every side, so its curves stay concentric.
const BAR_BASE_CLASS =
  "fixed start-5 end-5 bottom-[calc(20px+env(safe-area-inset-bottom))] z-40 h-bottom-bar rounded-chip border p-1.5 transition-[translate,opacity] duration-300 ease-out data-[hidden=true]:pointer-events-none data-[hidden=true]:translate-y-[calc(100%+24px)] data-[hidden=true]:opacity-0";

const BAR_VARIANT_CLASS: Record<BottomNavVariant, string> = {
  solid: "border-border bg-surface shadow-card-hover",
  // The glass surface, blur, saturation and solid fallback live in globals.css.
  glass: "bottom-nav-glass",
};

const ITEM_CLASS =
  "focus-ring motion-fast relative z-10 flex h-full min-h-11 min-w-11 flex-col items-center justify-center gap-0.5 rounded-chip px-px active:scale-[0.92]";

const ITEM_IDLE_CLASS: Record<BottomNavVariant, string> = {
  solid: "text-muted-foreground hover:text-primary",
  // The glass surface is translucent, so idle items use the full foreground
  // colour to keep labels and icons at 4.5:1 over any content.
  glass: "text-foreground hover:text-primary",
};

const PRIMARY_CLASS =
  "focus-ring motion-fast relative z-10 grid size-13.5 place-items-center justify-self-center rounded-chip bg-primary text-on-primary active:scale-[0.92]";

const INDICATOR_CLASS =
  "pointer-events-none absolute left-0 top-0 z-0 h-13.5 rounded-chip bg-primary-soft";

// The leading edge reaches the target first, then the trailing edge settles.
const INDICATOR_PHASE_TIMES = [0, 0.45, 1];
const INDICATOR_EASE = [MOTION_EASE.enter, MOTION_EASE.enter];

// useLayoutEffect avoids a flash on the first client paint; the server renders
// the empty hidden pill and hydrates to the measured position.
const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

function findItemElement(container: HTMLElement, key: string): HTMLElement | null {
  const elements = container.querySelectorAll<HTMLElement>(
    "[data-bottom-nav-item]",
  );

  for (const element of elements) {
    if (element.dataset.bottomNavItem === key) return element;
  }

  return null;
}

function measureIndicatorRect(
  container: HTMLElement,
  target: HTMLElement,
): BottomNavIndicatorRect {
  const containerRect = container.getBoundingClientRect();
  const targetRect = target.getBoundingClientRect();

  return {
    x: targetRect.left - containerRect.left,
    width: targetRect.width,
  };
}

function isSameRect(
  first: BottomNavIndicatorRect,
  second: BottomNavIndicatorRect,
): boolean {
  return (
    Math.abs(first.x - second.x) < 0.5 &&
    Math.abs(first.width - second.width) < 0.5
  );
}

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
  variant = "solid",
  className,
}: BottomNavProps) {
  const barRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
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
  const [pendingTap, setPendingTap] = useState<PendingTap | null>(null);
  const reduceMotion = useReducedMotion();
  const shouldReduceMotion = reduceMotion === true;
  const indicatorX = useMotionValue(0);
  const indicatorWidth = useMotionValue(0);
  const indicatorOpacity = useMotionValue(0);
  const hasPlacedRef = useRef(false);
  const indicatorShownRef = useRef(false);
  const placedKeyRef = useRef<string | null>(null);
  const placedRectRef = useRef<BottomNavIndicatorRect | null>(null);

  const itemsKey = items
    .map(
      (item) =>
        `${item.key}:${item.label}:${item.active === true ? "1" : "0"}:${item.primary === true ? "1" : "0"}`,
    )
    .join("|");
  // A tap moves the pill immediately; once the route changes, its pending tap
  // no longer applies, so back/forward, redirects and programmatic navigation
  // follow the route alone.
  const optimisticKey =
    pendingTap !== null && pendingTap.routeKey === routeKey
      ? pendingTap.key
      : null;
  const indicatorKey = getBottomNavIndicatorKey(items, optimisticKey);

  // A tap is only optimistic while the route has not changed yet. When it
  // changes, clear the optimistic key during render so the route stays source
  // of truth and an old tap cannot revive itself on a later return.
  if (pendingTap !== null && pendingTap.routeKey !== routeKey) {
    setPendingTap(null);
  }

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

  useIsomorphicLayoutEffect(() => {
    const grid = gridRef.current;
    if (grid === null) return;

    function stopAll() {
      indicatorX.stop();
      indicatorWidth.stop();
      indicatorOpacity.stop();
    }

    if (indicatorKey === null) {
      placedKeyRef.current = null;
      placedRectRef.current = null;

      if (!hasPlacedRef.current) {
        hasPlacedRef.current = true;
        indicatorShownRef.current = false;
        indicatorOpacity.set(0);
        return;
      }

      if (indicatorShownRef.current) {
        // No bar owner, such as a page inside the "more" sheet: fade out where
        // it is instead of leaving a stale pill.
        indicatorShownRef.current = false;
        stopAll();
        if (shouldReduceMotion) {
          indicatorOpacity.set(0);
        } else {
          animate(indicatorOpacity, 0, {
            duration: MOTION_DURATION.exit,
            ease: MOTION_EASE.exit,
          });
        }
      } else if (shouldReduceMotion) {
        indicatorOpacity.stop();
        indicatorOpacity.set(0);
      }

      return;
    }

    const target = findItemElement(grid, indicatorKey);
    if (target === null) return;

    const rect = measureIndicatorRect(grid, target);
    const placedRect = placedRectRef.current;
    const sameTarget =
      hasPlacedRef.current &&
      indicatorShownRef.current &&
      placedKeyRef.current === indicatorKey &&
      placedRect !== null &&
      isSameRect(placedRect, rect);

    // The route catching up with an optimistic tap must not cut the motion
    // short; leave an animation that is already heading to this same place.
    if (sameTarget && !shouldReduceMotion) return;

    const firstPlace = !hasPlacedRef.current;
    const wasShown = indicatorShownRef.current;
    stopAll();

    if (firstPlace) {
      indicatorX.set(rect.x);
      indicatorWidth.set(rect.width);
      indicatorOpacity.set(1);
      hasPlacedRef.current = true;
      indicatorShownRef.current = true;
      placedKeyRef.current = indicatorKey;
      placedRectRef.current = rect;
      return;
    }

    if (shouldReduceMotion) {
      indicatorX.set(rect.x);
      indicatorWidth.set(rect.width);
      indicatorOpacity.set(1);
      indicatorShownRef.current = true;
      placedKeyRef.current = indicatorKey;
      placedRectRef.current = rect;
      return;
    }

    if (!wasShown) {
      // Coming back from a page with no bar owner: place it at the target and
      // fade in. It never slides from the old hidden position.
      indicatorX.set(rect.x);
      indicatorWidth.set(rect.width);
      indicatorShownRef.current = true;
      placedKeyRef.current = indicatorKey;
      placedRectRef.current = rect;
      animate(indicatorOpacity, 1, {
        duration: MOTION_DURATION.base,
        ease: MOTION_EASE.enter,
      });
      return;
    }

    const previousKey = placedKeyRef.current;
    indicatorShownRef.current = true;
    placedKeyRef.current = indicatorKey;
    placedRectRef.current = rect;

    if (previousKey === indicatorKey) {
      // Same target with a new box (for example after a label or font change):
      // snap to the measured geometry instead of sliding.
      indicatorX.set(rect.x);
      indicatorWidth.set(rect.width);
      indicatorOpacity.set(1);
      return;
    }

    const frames = getBottomNavIndicatorKeyframes(
      { x: indicatorX.get(), width: indicatorWidth.get() },
      rect,
    );
    const transition = {
      duration: MOTION_DURATION.indicator,
      times: INDICATOR_PHASE_TIMES,
      ease: INDICATOR_EASE,
    };

    animate(indicatorX, frames.x, transition);
    animate(indicatorWidth, frames.width, transition);
    if (indicatorOpacity.get() < 1) {
      animate(indicatorOpacity, 1, {
        duration: MOTION_DURATION.fast,
        ease: MOTION_EASE.enter,
      });
    }
  }, [
    indicatorKey,
    itemsKey,
    shouldReduceMotion,
    indicatorOpacity,
    indicatorWidth,
    indicatorX,
  ]);

  // Resize, orientation and font changes move the active cell. Snap the pill
  // to the new measured box so it stays aligned without replaying the motion.
  useIsomorphicLayoutEffect(() => {
    const grid = gridRef.current;
    if (grid === null || indicatorKey === null) return;

    function syncToTarget() {
      if (grid === null || indicatorKey === null) return;

      const target = findItemElement(grid, indicatorKey);
      if (target === null) return;

      const rect = measureIndicatorRect(grid, target);
      const placedRect = placedRectRef.current;
      if (placedRect !== null && isSameRect(placedRect, rect)) return;

      indicatorX.stop();
      indicatorWidth.stop();
      indicatorX.set(rect.x);
      indicatorWidth.set(rect.width);
      placedRectRef.current = rect;
    }

    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(syncToTarget);
    observer?.observe(grid);
    for (const element of grid.querySelectorAll<HTMLElement>(
      "[data-bottom-nav-item]",
    )) {
      observer?.observe(element);
    }
    window.addEventListener("resize", syncToTarget);
    window.addEventListener("orientationchange", syncToTarget);

    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", syncToTarget);
      window.removeEventListener("orientationchange", syncToTarget);
    };
  }, [indicatorKey, itemsKey, indicatorWidth, indicatorX]);

  useEffect(() => {
    return () => {
      indicatorX.stop();
      indicatorWidth.stop();
      indicatorOpacity.stop();
    };
  }, [indicatorOpacity, indicatorWidth, indicatorX]);

  function handleLinkClick(
    item: BottomNavItem,
    event: ReactMouseEvent<HTMLAnchorElement>,
  ) {
    if (!isPlainBottomNavClick(event)) return;
    setPendingTap({ key: item.key, routeKey });
  }

  const hiddenByScroll =
    hideOnScroll && scrollState.routeKey === routeKey && scrollState.hidden;
  const isHidden = editing || (hiddenByScroll && !focusedInside);

  return (
    <nav
      ref={barRef}
      aria-label={label}
      data-hidden={isHidden ? "true" : "false"}
      data-variant={variant}
      className={cn(BAR_BASE_CLASS, BAR_VARIANT_CLASS[variant], className)}
    >
      <div
        ref={gridRef}
        className="relative grid h-full items-center"
        style={{
          // Labels set the minimum column width, so long labels stay on one
          // line at 320px while spare width still gives equal columns.
          gridTemplateColumns: `repeat(${items.length}, minmax(max-content, 1fr))`,
        }}
      >
        <m.span
          aria-hidden="true"
          data-bottom-nav-pill=""
          data-visible={indicatorKey !== null ? "true" : "false"}
          className={INDICATOR_CLASS}
          style={{
            x: indicatorX,
            width: indicatorWidth,
            opacity: indicatorOpacity,
          }}
        />

        {items.map((item) => {
          const Icon = item.icon;
          const active = item.active === true;
          const current = active ? "page" : undefined;

          if (item.primary) {
            return (
              <Link
                key={item.key}
                href={item.href ?? "/"}
                data-bottom-nav-item={item.key}
                onClick={(event) => handleLinkClick(item, event)}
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
              <span className="whitespace-nowrap text-center text-label-sm leading-tight">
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
              : ITEM_IDLE_CLASS[variant],
          );

          if (item.href !== undefined) {
            return (
              <Link
                key={item.key}
                href={item.href}
                data-bottom-nav-item={item.key}
                onClick={(event) => handleLinkClick(item, event)}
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
              data-bottom-nav-item={item.key}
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
