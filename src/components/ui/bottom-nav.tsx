"use client";

import Link from "next/link";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentType,
} from "react";

import {
  getBottomNavIndicatorKey,
  isKeyboardNavFocus,
  readBottomNavIndicator,
  rememberBottomNavIndicator,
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

type BottomNavProps = {
  label: string;
  items: readonly BottomNavItem[];
  /** Changes on every route change, so the bar comes back into view. */
  routeKey?: string;
  /** Identifies this bar in the saved pill position, so the site and the
      dashboard bars never share a box. */
  indicatorId?: string;
  className?: string;
};

// Floating glass pill bar: 14px inset from each inline edge, 16px plus the
// safe area from the bottom, 68px tall, 6px padding and 1px border. The glass
// surface, blur, saturation and solid fallback live in globals.css.
const BAR_CLASS =
  "bottom-nav-glass fixed start-3.5 end-3.5 bottom-[calc(16px+env(safe-area-inset-bottom))] z-40 h-bottom-bar rounded-chip border border-border p-1.5 shadow-card-hover transition-[translate,opacity] duration-300 ease-out data-[hidden=true]:pointer-events-none data-[hidden=true]:translate-y-[calc(100%+24px)] data-[hidden=true]:opacity-0";

const ITEM_CLASS =
  "focus-ring motion-fast relative z-10 flex h-full min-h-11 min-w-11 flex-col items-center justify-center gap-0.5 rounded-chip px-px active:scale-[0.92] motion-reduce:active:scale-100 motion-reduce:transition-none";

// The glass surface is translucent, so idle items use the full foreground
// colour to keep labels and icons at 4.5:1 over any content.
const ITEM_IDLE_CLASS = "text-foreground hover:text-primary";

const PRIMARY_CLASS =
  "focus-ring motion-fast relative z-10 grid size-13.5 place-items-center justify-self-center rounded-chip bg-primary text-on-primary active:scale-[0.92] motion-reduce:active:scale-100 motion-reduce:transition-none";

const INDICATOR_CLASS =
  "pointer-events-none absolute top-0 z-0 h-13.5 rounded-chip bg-primary-soft";

const INDICATOR_TRANSITION =
  "inset-inline-start 450ms cubic-bezier(0.34, 1.35, 0.5, 1)";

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

  // inset-inline-start is logical, so measure from the inline-start edge in
  // both directions instead of assuming left-to-right.
  const isRtl = getComputedStyle(container).direction === "rtl";
  const x = isRtl
    ? containerRect.right - targetRect.right
    : targetRect.left - containerRect.left;

  return {
    x,
    width: targetRect.width,
  };
}

// The current box of an item, or the remembered box when that item is not in
// this bar any more.
function boxForItem(
  grid: HTMLElement,
  key: string,
  fallback: BottomNavIndicatorRect | null,
): BottomNavIndicatorRect | null {
  const element = findItemElement(grid, key);
  return element === null ? fallback : measureIndicatorRect(grid, element);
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
  indicatorId = "bottom-nav",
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

  const [indicatorRect, setIndicatorRect] = useState({ x: 0, width: 0 });
  const [indicatorVisible, setIndicatorVisible] = useState(false);
  const [indicatorTransition, setIndicatorTransition] = useState(
    INDICATOR_TRANSITION,
  );

  const hasPlacedRef = useRef(false);
  const indicatorVisibleRef = useRef(false);
  const placedKeyRef = useRef<string | null>(null);
  const placedRectRef = useRef<BottomNavIndicatorRect | null>(null);
  // True while a slide waits one frame for the pill to sit on its old box.
  // The resize observer must not snap over that start position.
  const pendingSlideRef = useRef(false);

  const itemsKey = items
    .map(
      (item) =>
        `${item.key}:${item.label}:${item.active === true ? "1" : "0"}:${item.primary === true ? "1" : "0"}`,
    )
    .join("|");

  // The active item comes from the route. There is no optimistic tap state.
  const indicatorKey = getBottomNavIndicatorKey(items, null);

  // Hide while the page moves down, show while it moves up, and always show at
  // the top or the end of the page where the bar has nowhere to hide for.
  useEffect(() => {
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
  }, [routeKey]);

  useEffect(() => {
    function handleFocusIn(event: FocusEvent) {
      const target = event.target;
      setEditing(isEditableTarget(target));
      // Only keyboard focus brings the bar back. A pointer tap on a bar item
      // must not keep the bar open while the page scrolls.
      setFocusedInside(
        target instanceof HTMLElement &&
          barRef.current?.contains(target) === true &&
          isKeyboardNavFocus(target),
      );
    }

    function handleFocusOut(event: FocusEvent) {
      const next = event.relatedTarget;
      setEditing(isEditableTarget(next));
      setFocusedInside(
        next instanceof HTMLElement &&
          barRef.current?.contains(next) === true &&
          isKeyboardNavFocus(next),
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

    if (indicatorKey === null) {
      // No bar item owns this route: hide the pill. The last box stays saved
      // so the next active item slides in from it instead of jumping.
      if (indicatorVisibleRef.current) {
        indicatorVisibleRef.current = false;
        setIndicatorVisible(false);
      }
      hasPlacedRef.current = true;
      return;
    }

    const target = findItemElement(grid, indicatorKey);
    if (target === null) return;

    const rect = measureIndicatorRect(grid, target);
    const isFirstMount = !hasPlacedRef.current;
    const wasVisible = indicatorVisibleRef.current;
    const previousKey = placedKeyRef.current;
    const previousRect = placedRectRef.current;
    let slideFrame: number | null = null;

    const finish = () => {
      indicatorVisibleRef.current = true;
      hasPlacedRef.current = true;
      placedKeyRef.current = indicatorKey;
      placedRectRef.current = rect;
      rememberBottomNavIndicator(indicatorId, indicatorKey, rect);
    };

    const restoreTransition = () => {
      requestAnimationFrame(() => setIndicatorTransition(INDICATOR_TRANSITION));
    };

    const snapToTarget = () => {
      setIndicatorTransition("none");
      setIndicatorRect(rect);
      setIndicatorVisible(true);
      finish();
      restoreTransition();
    };

    // Place the pill on its previous box without easing, then move it to the
    // new box in the next frame so the slide starts from the right edge.
    const slideFrom = (fromRect: BottomNavIndicatorRect) => {
      setIndicatorTransition("none");
      setIndicatorRect(fromRect);
      setIndicatorVisible(true);
      indicatorVisibleRef.current = true;
      pendingSlideRef.current = true;
      slideFrame = requestAnimationFrame(() => {
        slideFrame = null;
        pendingSlideRef.current = false;
        setIndicatorTransition(INDICATOR_TRANSITION);
        setIndicatorRect(rect);
        finish();
      });
    };

    // Where the pill was last shown: an in-place bar keeps its last active
    // item; a fresh instance (after a Suspense fallback swap) reads the box
    // that this bar saved earlier.
    let originKey: string | null = null;
    let originRect: BottomNavIndicatorRect | null = null;

    if (isFirstMount || !wasVisible) {
      if (isFirstMount || previousKey === null) {
        const remembered = readBottomNavIndicator(indicatorId);
        if (remembered !== null) {
          originKey = remembered.key;
          originRect = boxForItem(grid, remembered.key, remembered.rect);
        }
      } else {
        originKey = previousKey;
        originRect = boxForItem(grid, previousKey, previousRect);
      }
    }

    const canSlide =
      originKey !== null &&
      originRect !== null &&
      originKey !== indicatorKey &&
      !isSameRect(originRect, rect);

    if (!isFirstMount && wasVisible) {
      if (previousKey !== indicatorKey) {
        // Item to item: the same pill eases to the new box.
        setIndicatorTransition(INDICATOR_TRANSITION);
        setIndicatorRect(rect);
        setIndicatorVisible(true);
        finish();
      } else if (previousRect === null || !isSameRect(previousRect, rect)) {
        // Same item after the cells moved (items added or removed): snap.
        snapToTarget();
      } else {
        // Nothing moved. Make sure an earlier snap left the easing on.
        restoreTransition();
      }
    } else if (!canSlide || originKey === null || originRect === null) {
      // First load, or returning to the same item: no motion to show.
      snapToTarget();
    } else if (!isFirstMount) {
      // The pill is still on its last box (it was only hidden while the route
      // had no owner), so one transition slides it into view at the new item.
      setIndicatorTransition(INDICATOR_TRANSITION);
      setIndicatorRect(rect);
      setIndicatorVisible(true);
      finish();
    } else {
      hasPlacedRef.current = true;
      placedKeyRef.current = originKey;
      placedRectRef.current = originRect;
      slideFrom(originRect);
    }

    return () => {
      if (slideFrame !== null) cancelAnimationFrame(slideFrame);
      pendingSlideRef.current = false;
    };
  }, [indicatorId, indicatorKey, itemsKey]);

  // Resize, orientation and font changes move the active cell. Snap the pill to
  // the new measured box without replaying the motion.
  useIsomorphicLayoutEffect(() => {
    const grid = gridRef.current;
    if (grid === null || indicatorKey === null) return;

    function syncToTarget() {
      if (grid === null || indicatorKey === null) return;
      if (pendingSlideRef.current) return;

      const target = findItemElement(grid, indicatorKey);
      if (target === null) return;

      const rect = measureIndicatorRect(grid, target);
      const placedRect = placedRectRef.current;
      if (placedRect !== null && isSameRect(placedRect, rect)) return;

      setIndicatorTransition("none");
      setIndicatorRect(rect);
      placedKeyRef.current = indicatorKey;
      placedRectRef.current = rect;
      rememberBottomNavIndicator(indicatorId, indicatorKey, rect);

      requestAnimationFrame(() => setIndicatorTransition(INDICATOR_TRANSITION));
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
  }, [indicatorId, indicatorKey, itemsKey]);

  const hiddenByScroll =
    scrollState.routeKey === routeKey && scrollState.hidden;
  const isHidden = editing || (hiddenByScroll && !focusedInside);

  return (
    <nav
      ref={barRef}
      aria-label={label}
      data-hidden={isHidden ? "true" : "false"}
      className={cn(BAR_CLASS, className)}
    >
      <div
        ref={gridRef}
        className="relative grid h-full items-center"
        style={{
          gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))`,
        }}
      >
        <span
          aria-hidden="true"
          data-bottom-nav-pill=""
          data-visible={indicatorKey !== null ? "true" : "false"}
          className={INDICATOR_CLASS}
          style={{
            insetInlineStart: `${indicatorRect.x}px`,
            width: `${indicatorRect.width}px`,
            opacity: indicatorVisible ? 1 : 0,
            transition: indicatorTransition,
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
                aria-label={item.label}
                aria-current={current}
                className={cn(
                  PRIMARY_CLASS,
                  active && "rotate-6 ring-[5px] ring-primary-soft",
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
            active ? "text-primary-soft-foreground" : ITEM_IDLE_CLASS,
          );

          if (item.href !== undefined) {
            return (
              <Link
                key={item.key}
                href={item.href}
                data-bottom-nav-item={item.key}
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
