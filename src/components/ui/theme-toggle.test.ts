import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import ThemeToggle, {
  getNextTheme,
  MoonIcon,
  SunIcon,
} from "@/src/components/ui/theme-toggle";

vi.mock("next-themes", () => ({
  useTheme: () => ({ resolvedTheme: "dark", setTheme: () => {} }),
}));

describe("ThemeToggle", () => {
  it("renders one plain toggle button with a Persian label", () => {
    const html = renderToStaticMarkup(createElement(ThemeToggle));
    const buttons = html.match(/<button/g) ?? [];

    expect(buttons).toHaveLength(1);
    expect(html).toContain('type="button"');
    expect(html).toContain('aria-label="تغییر پوسته"');
    expect(html).not.toContain("aria-haspopup");
    expect(html).not.toContain('role="menu"');
    expect(html).not.toContain("سیستم");
  });

  it("switches the icon with CSS instead of a menu or mounted state", () => {
    const html = renderToStaticMarkup(createElement(ThemeToggle));

    expect(html).toContain("dark:hidden");
    expect(html).toContain("hidden dark:block");
    expect(html).toContain("<circle");
    expect(html).toContain("M21 12.79");
  });

  it("keeps the icon button shape and style tokens", () => {
    const html = renderToStaticMarkup(createElement(ThemeToggle));

    expect(html).toContain("size-control-md");
    expect(html).toContain("max-lg:size-control-touch");
    expect(html).toContain("rounded-control");
    expect(html).toContain("focus-ring");
  });
});

describe("Theme icons", () => {
  it("hide from assistive tech", () => {
    const sun = renderToStaticMarkup(createElement(SunIcon));
    const moon = renderToStaticMarkup(createElement(MoonIcon));

    expect(sun).toContain('aria-hidden="true"');
    expect(moon).toContain('aria-hidden="true"');
  });
});

describe("getNextTheme", () => {
  it("flips the resolved theme", () => {
    expect(getNextTheme("dark")).toBe("light");
    expect(getNextTheme("light")).toBe("dark");
  });

  it("falls back to dark when the theme is not resolved yet", () => {
    expect(getNextTheme(undefined)).toBe("dark");
  });
});
