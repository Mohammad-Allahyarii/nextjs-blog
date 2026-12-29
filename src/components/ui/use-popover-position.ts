"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  type RefObject,
} from "react";

import {
  computePopoverPosition,
  POPOVER_GAP,
  POPOVER_MARGIN,
} from "@/src/lib/utils/popover-position.utils";

// Layout effect runs before paint in the browser; the server falls back to an effect.
const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

export type PopoverPositionStrategy = "fixed" | "absolute";

type UsePopoverPositionOptions<
  TTrigger extends HTMLElement,
  TPanel extends HTMLElement,
> = {
  open: boolean;
  triggerRef: RefObject<TTrigger | null>;
  panelRef: RefObject<TPanel | null>;
  gap?: number;
  margin?: number;
  /** `fixed` for top-layer popovers; `absolute` for panels inside an offset parent. */
  strategy?: PopoverPositionStrategy;
};

/**
 * Shared placement for every project-built popover and dropdown.
 *
 * It positions the panel in viewport coordinates and recalculates on open,
 * resize, scroll (including scrolled ancestors) and panel size changes. The
 * pure math lives in `computePopoverPosition`.
 */
export function usePopoverPosition<
  TTrigger extends HTMLElement,
  TPanel extends HTMLElement,
>({
  open,
  triggerRef,
  panelRef,
  gap = POPOVER_GAP,
  margin = POPOVER_MARGIN,
  strategy = "fixed",
}: UsePopoverPositionOptions<TTrigger, TPanel>): () => void {
  const update = useCallback(() => {
    const trigger = triggerRef.current;
    const panel = panelRef.current;
    if (trigger === null || panel === null) return;

    const triggerRect = trigger.getBoundingClientRect();
    const panelRect = panel.getBoundingClientRect();
    const viewport = {
      width: document.documentElement.clientWidth || window.innerWidth,
      height: document.documentElement.clientHeight || window.innerHeight,
    };

    const next = computePopoverPosition({
      trigger: {
        left: triggerRect.left,
        right: triggerRect.right,
        top: triggerRect.top,
        bottom: triggerRect.bottom,
      },
      panel: { width: panelRect.width, height: panelRect.height },
      viewport,
      gap,
      margin,
    });

    let left = next.left;
    let top = next.top;

    if (strategy === "absolute") {
      const offsetParent = panel.offsetParent;
      if (offsetParent instanceof HTMLElement) {
        const parentRect = offsetParent.getBoundingClientRect();
        // Absolute coordinates start at the padding box of the offset parent.
        left -=
          parentRect.left + offsetParent.clientLeft - offsetParent.scrollLeft;
        top -= parentRect.top + offsetParent.clientTop - offsetParent.scrollTop;
      }
    }

    panel.style.left = `${Math.round(left)}px`;
    panel.style.top = `${Math.round(top)}px`;
    panel.style.right = "auto";
    panel.style.bottom = "auto";
    panel.dataset.placement = next.placement;
  }, [gap, margin, panelRef, strategy, triggerRef]);

  useIsomorphicLayoutEffect(() => {
    if (!open) return;

    update();

    let frame = 0;
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };

    window.addEventListener("resize", schedule);
    // Capture catches scroll events of any ancestor, not only the page.
    window.addEventListener("scroll", schedule, true);
    window.visualViewport?.addEventListener("resize", schedule);

    const trigger = triggerRef.current;
    const panel = panelRef.current;
    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(schedule);
    if (observer !== null) {
      if (trigger !== null) observer.observe(trigger);
      if (panel !== null) observer.observe(panel);
    }

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("scroll", schedule, true);
      window.visualViewport?.removeEventListener("resize", schedule);
      observer?.disconnect();
    };
  }, [open, panelRef, triggerRef, update]);

  return update;
}
