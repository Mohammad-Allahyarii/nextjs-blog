import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import DateField, {
  runDateFieldTriggerClick,
} from "@/src/components/ui/date-field";

function render(): string {
  return renderToStaticMarkup(
    createElement(DateField, { name: "from", label: "از تاریخ" }),
  );
}

describe("DateField desktop", () => {
  it("wires the trigger to the native popover so a click opens the calendar", () => {
    const html = render();
    const trigger =
      html.match(/<button[^>]*aria-haspopup="dialog"[^>]*>/)?.[0] ?? "";
    const panel = html.match(/<div[^>]*popover="auto"[^>]*>/)?.[0] ?? "";
    const panelId = panel.match(/id="([^"]+)"/)?.[1] ?? "";

    expect(panelId).not.toBe("");
    expect(panel).toContain('role="dialog"');
    expect(trigger.toLowerCase()).toContain(
      `popovertarget="${panelId.toLowerCase()}"`,
    );
    expect(trigger).toContain(`aria-controls="${panelId}"`);
  });

  it("does not call showPopover on click, because the native toggle owns opening", () => {
    const openSheet = vi.fn();

    runDateFieldTriggerClick({ isDesktop: true, openSheet });

    expect(openSheet).not.toHaveBeenCalled();
  });

  it("opens the sheet on touch viewports", () => {
    const openSheet = vi.fn();

    runDateFieldTriggerClick({ isDesktop: false, openSheet });

    expect(openSheet).toHaveBeenCalledOnce();
  });
});
