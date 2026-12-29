export type PopoverRect = {
  left: number;
  right: number;
  top: number;
  bottom: number;
};

export type ComputePopoverPositionInput = {
  trigger: PopoverRect;
  panel: { width: number; height: number };
  viewport: { width: number; height: number };
  gap?: number;
  margin?: number;
};

export type PopoverPlacement = "top" | "bottom";

export type PopoverPosition = {
  left: number;
  top: number;
  placement: PopoverPlacement;
};

/** Space between the trigger and the panel. */
export const POPOVER_GAP = 6;

/** Smallest distance the panel keeps from every viewport edge. */
export const POPOVER_MARGIN = 8;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Places a panel against its trigger in viewport coordinates.
 *
 * Default: the panel's right edge lines up with the trigger's right edge. When
 * that would cross the start margin, the left edges line up instead. The panel
 * always keeps the viewport margin. Vertically it opens below the trigger
 * unless there is not enough room there and more room above.
 */
export function computePopoverPosition({
  trigger,
  panel,
  viewport,
  gap = POPOVER_GAP,
  margin = POPOVER_MARGIN,
}: ComputePopoverPositionInput): PopoverPosition {
  const viewportWidth = Math.max(0, viewport.width);
  const viewportHeight = Math.max(0, viewport.height);

  const maxLeft = Math.max(margin, viewportWidth - panel.width - margin);
  const rightAlignedLeft = trigger.right - panel.width;
  const left =
    rightAlignedLeft < margin
      ? clamp(trigger.left, margin, maxLeft)
      : clamp(rightAlignedLeft, margin, maxLeft);

  const spaceBelow = viewportHeight - margin - trigger.bottom - gap;
  const spaceAbove = trigger.top - gap - margin;
  const openAbove = panel.height > spaceBelow && spaceAbove > spaceBelow;
  const rawTop = openAbove
    ? trigger.top - gap - panel.height
    : trigger.bottom + gap;
  const maxTop = Math.max(margin, viewportHeight - panel.height - margin);
  const top = clamp(rawTop, margin, maxTop);

  return { left, top, placement: openAbove ? "top" : "bottom" };
}
