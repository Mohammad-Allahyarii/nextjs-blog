import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import ThemeToggle, {
  getNextMenuIndex,
  normalizeTheme,
  THEME_OPTIONS,
  ThemeIcon,
} from "@/src/components/ui/theme-toggle";

vi.mock("next-themes", () => ({
  useTheme: () => ({ theme: "dark", setTheme: () => {} }),
}));

function renderToggle(menuItemClassName?: string): string {
  return renderToStaticMarkup(
    createElement(ThemeToggle, { menuItemClassName }),
  );
}

function triggerTag(html: string): string {
  const match = html.match(/<button[^>]*>/);
  if (match === null) throw new Error("no trigger button");
  return match[0];
}

describe("ThemeToggle trigger", () => {
  it("uses the icon button size and opens a menu", () => {
    const html = renderToggle();
    const trigger = triggerTag(html);

    expect(trigger).toContain('type="button"');
    expect(trigger).toContain('aria-label="تغییر پوسته"');
    expect(trigger).toContain('aria-haspopup="menu"');
    expect(trigger).toContain('aria-expanded="false"');
    expect(trigger).toContain("aria-controls=");
    expect(trigger).toContain("size-control-md");
    expect(trigger).toContain("max-lg:size-control-touch");
    expect(html).toContain("rounded-control");
  });

  it("shows the system icon before the stored theme is known", () => {
    const html = renderToggle();

    expect(html).toContain("<rect");
  });
});

describe("ThemeToggle menu", () => {
  it("renders a closed menu with three radio items", () => {
    const html = renderToggle();

    expect(html).toContain('role="menu"');
    expect(html).toContain("hidden=\"\"");
    expect(html.match(/role="menuitemradio"/g)).toHaveLength(3);
    expect(html).toContain("روشن");
    expect(html).toContain("تیره");
    expect(html).toContain("سیستم");
  });

  it("marks only the selected option and gives every item an icon", () => {
    const html = renderToggle();
    const items = html.match(/<button[^>]*role="menuitemradio"[\s\S]*?<\/button>/g);

    expect(items).not.toBeNull();
    expect(items).toHaveLength(3);

    for (const item of items ?? []) {
      expect(item).toContain("<svg");
    }

    const checked = (items ?? []).filter((item) =>
      item.includes('aria-checked="true"'),
    );
    expect(checked).toHaveLength(1);
    expect(checked[0]).toContain("سیستم");
    expect(html.match(/m5 12\.5 4\.5 4\.5L19 7\.5/g)).toHaveLength(1);
  });

  it("hangs from the inline end and caps its width for right-to-left pages", () => {
    const html = renderToggle();

    expect(html).toContain("end-0");
    expect(html).toContain("max-w-[calc(100vw-1rem)]");
  });

  it("keeps the default item size and accepts a caller size class", () => {
    const defaultHtml = renderToggle();
    const defaultItems =
      defaultHtml.match(/<button[^>]*role="menuitemradio"[^>]*>/g) ?? [];

    expect(defaultItems).toHaveLength(3);
    for (const item of defaultItems) {
      expect(item).not.toContain("min-h-control-touch");
    }

    const sizedHtml = renderToggle("min-h-control-touch lg:min-h-control-sm");
    const sizedItems =
      sizedHtml.match(/<button[^>]*role="menuitemradio"[^>]*>/g) ?? [];

    expect(sizedItems).toHaveLength(3);
    for (const item of sizedItems) {
      expect(item).toContain("min-h-control-touch");
      expect(item).toContain("lg:min-h-control-sm");
    }
  });
});

describe("ThemeIcon", () => {
  it("draws a different icon for each option", () => {
    const light = renderToStaticMarkup(
      createElement(ThemeIcon, { theme: "light" }),
    );
    const dark = renderToStaticMarkup(
      createElement(ThemeIcon, { theme: "dark" }),
    );
    const system = renderToStaticMarkup(
      createElement(ThemeIcon, { theme: "system" }),
    );

    expect(light).toContain("<circle");
    expect(dark).toContain("M21 12.79");
    expect(system).toContain("<rect");
    expect(new Set([light, dark, system]).size).toBe(3);
  });

  it("hides the icon from assistive tech", () => {
    const html = renderToStaticMarkup(
      createElement(ThemeIcon, { theme: "light" }),
    );

    expect(html).toContain('aria-hidden="true"');
  });
});

describe("normalizeTheme", () => {
  it("keeps the three known options", () => {
    expect(normalizeTheme("light")).toBe("light");
    expect(normalizeTheme("dark")).toBe("dark");
    expect(normalizeTheme("system")).toBe("system");
  });

  it("falls back to system for a missing or unknown value", () => {
    expect(normalizeTheme(undefined)).toBe("system");
    expect(normalizeTheme("blue")).toBe("system");
    expect(normalizeTheme("")).toBe("system");
  });
});

describe("getNextMenuIndex", () => {
  const count = THEME_OPTIONS.length;

  it("moves down and wraps to the first item", () => {
    expect(getNextMenuIndex(0, "ArrowDown", count)).toBe(1);
    expect(getNextMenuIndex(count - 1, "ArrowDown", count)).toBe(0);
  });

  it("moves up and wraps to the last item", () => {
    expect(getNextMenuIndex(1, "ArrowUp", count)).toBe(0);
    expect(getNextMenuIndex(0, "ArrowUp", count)).toBe(count - 1);
  });

  it("jumps to the ends with Home and End", () => {
    expect(getNextMenuIndex(1, "Home", count)).toBe(0);
    expect(getNextMenuIndex(1, "End", count)).toBe(count - 1);
  });

  it("ignores the other keys and an empty menu", () => {
    expect(getNextMenuIndex(0, "Tab", count)).toBeNull();
    expect(getNextMenuIndex(0, "Enter", count)).toBeNull();
    expect(getNextMenuIndex(0, "ArrowDown", 0)).toBeNull();
  });
});
