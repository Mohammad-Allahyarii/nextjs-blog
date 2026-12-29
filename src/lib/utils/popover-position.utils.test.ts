import { describe, expect, it } from "vitest";

import {
  computePopoverPosition,
  POPOVER_GAP,
  POPOVER_MARGIN,
  type PopoverRect,
} from "@/src/lib/utils/popover-position.utils";

const VIEWPORT = { width: 800, height: 600 };
const PANEL = { width: 240, height: 200 };

function rect(overrides: Partial<PopoverRect> = {}): PopoverRect {
  return { left: 400, right: 440, top: 100, bottom: 140, ...overrides };
}

function place(
  trigger: PopoverRect = rect(),
  panel = PANEL,
  viewport = VIEWPORT,
  options: { gap?: number; margin?: number } = {},
) {
  return computePopoverPosition({ trigger, panel, viewport, ...options });
}

describe("computePopoverPosition horizontal placement", () => {
  it("aligns the panel's right edge with the trigger's right edge by default", () => {
    const result = place();

    expect(result.left).toBe(440 - 240);
    expect(result.left + PANEL.width).toBe(440);
  });

  it("aligns the left edges when right alignment would cross the start margin", () => {
    const result = place(rect({ left: 20, right: 60 }));

    expect(result.left).toBe(20);
  });

  it("keeps the viewport margin when the trigger sits near the end edge", () => {
    const result = place(rect({ left: 760, right: 796 }));

    expect(result.left).toBe(VIEWPORT.width - PANEL.width - POPOVER_MARGIN);
    expect(result.left + PANEL.width).toBe(
      VIEWPORT.width - POPOVER_MARGIN,
    );
  });

  it("never crosses the start margin, even when the panel is very wide", () => {
    const result = place(rect({ left: 4, right: 12 }), {
      width: 900,
      height: 200,
    });

    expect(result.left).toBe(POPOVER_MARGIN);
  });

  it("accepts a custom margin", () => {
    const result = place(rect({ left: 10, right: 30 }), PANEL, VIEWPORT, {
      margin: 20,
    });

    expect(result.left).toBe(20);
  });
});

describe("computePopoverPosition vertical placement", () => {
  it("opens below the trigger when there is room below", () => {
    const result = place();

    expect(result.placement).toBe("bottom");
    expect(result.top).toBe(140 + POPOVER_GAP);
  });

  it("opens above when the panel does not fit below and more room is above", () => {
    const result = place(
      rect({ top: 300, bottom: 340 }),
      { width: 240, height: 260 },
    );

    expect(result.placement).toBe("top");
    expect(result.top).toBe(300 - POPOVER_GAP - 260);
  });

  it("stays below when the panel does not fit below but below has more room", () => {
    const result = place(
      rect({ top: 120, bottom: 160 }),
      { width: 240, height: 450 },
    );

    expect(result.placement).toBe("bottom");
    expect(result.top).toBe(
      VIEWPORT.height - 450 - POPOVER_MARGIN,
    );
  });

  it("keeps the top viewport margin when the panel is taller than the viewport", () => {
    const result = place(rect(), { width: 240, height: 700 });

    expect(result.top).toBe(POPOVER_MARGIN);
  });

  it("accepts a custom gap", () => {
    const result = place(rect(), PANEL, VIEWPORT, { gap: 12 });

    expect(result.top).toBe(140 + 12);
  });
});
