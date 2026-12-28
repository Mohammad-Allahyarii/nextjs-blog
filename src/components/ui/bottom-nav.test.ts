import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import BottomNav, {
  type BottomNavItem,
} from "@/src/components/ui/bottom-nav";

vi.mock("next/link", async () => {
  const { createElement: create } = await import("react");

  return {
    default: ({
      href,
      children,
      ...rest
    }: {
      href: string;
      children?: ReactNode;
    } & Record<string, unknown>) => create("a", { href, ...rest }, children),
  };
});

function TestIcon({ className }: { className?: string }) {
  return createElement("svg", { className, "data-test-icon": "" });
}

function item(
  overrides: Partial<BottomNavItem> & { key: string; label: string },
): BottomNavItem {
  return { icon: TestIcon, href: `/${overrides.key}`, ...overrides };
}

const BASE_ITEMS: BottomNavItem[] = [
  item({ key: "home", label: "خانه" }),
  item({ key: "blog", label: "مقالات" }),
  item({ key: "write", label: "نوشتن", href: "/new", primary: true }),
  item({ key: "categories", label: "دسته‌ها" }),
  {
    key: "search",
    label: "جستجو",
    icon: TestIcon,
    onClick: () => {},
    ariaHaspopup: "dialog",
  },
];

function withState(
  key: string,
  patch: Partial<BottomNavItem>,
): BottomNavItem[] {
  return BASE_ITEMS.map((entry) =>
    entry.key === key ? { ...entry, ...patch } : entry,
  );
}

function render(items: BottomNavItem[] = BASE_ITEMS): string {
  return renderToStaticMarkup(
    createElement(BottomNav, { label: "ناوبری پایین", items }),
  );
}

describe("BottomNav shell", () => {
  it("draws the floating solid bar with the given sizes and tokens", () => {
    const html = render();

    expect(html).toContain('aria-label="ناوبری پایین"');
    expect(html).toContain('data-hidden="false"');
    expect(html).toContain("start-5");
    expect(html).toContain("end-5");
    expect(html).toContain("bottom-[calc(20px+env(safe-area-inset-bottom))]");
    expect(html).toContain("h-bottom-bar");
    expect(html).toContain("p-1.5");
    expect(html).toContain("rounded-card");
    expect(html).toContain("border-border");
    expect(html).toContain("bg-surface");
    expect(html).toContain("shadow-card-hover");
    expect(html).not.toContain("backdrop-blur");
    expect(html).not.toContain("color-mix");
    expect(html).toContain("z-40");
  });

  it("keeps every item at least a 44px touch target", () => {
    const html = render();

    expect(html).toContain("min-h-11");
    expect(html).toContain("min-w-11");
  });

  it("splits the row into equal columns", () => {
    const html = render();

    expect(html).toContain("grid-template-columns:repeat(5, minmax(0, 1fr))");
    expect(html.match(/size-5\.5/g)).toHaveLength(5);
  });

  it("renders a button item without an aria-label that would hide its text", () => {
    const html = render();
    const button = html.match(/<button[^>]*>/)?.[0] ?? "";

    expect(button).toContain('type="button"');
    expect(button).toContain('aria-haspopup="dialog"');
    expect(button).not.toContain("aria-label");
    expect(button).toContain("active:scale-[0.92]");
    expect(button).toContain("focus-ring");
  });
});

describe("BottomNav active pill", () => {
  it("marks the active link and puts the pill on its column", () => {
    const html = render(withState("home", { active: true }));
    const home = html.match(/<a[^>]*href="\/home"[^>]*>/)?.[0] ?? "";

    expect(home).toContain('aria-current="page"');
    expect(home).toContain("text-primary-soft-foreground");
    expect(html).toContain("data-bottom-nav-pill");
    expect(html).toContain("bg-primary-soft");
    expect(html).toContain("h-13.5");
    expect(html).toContain("inset-inline-start:0%");
    expect(html).toContain("width:20%");
    expect(html).toContain(
      "transition:inset-inline-start 450ms cubic-bezier(0.34, 1.35, 0.5, 1)",
    );
  });

  it("slides the pill to a later column", () => {
    const html = render(withState("blog", { active: true }));

    expect(html).toContain("inset-inline-start:20%");
  });

  it("keeps the parent state on aria-current", () => {
    const html = render(
      withState("blog", { active: true, ariaCurrent: "true" }),
    );

    expect(html).toContain('aria-current="true"');
  });

  it("hides the pill when no item matches the route", () => {
    const html = render();

    expect(html).not.toContain("data-bottom-nav-pill");
  });

  it("marks the primary action with a ring and hides the pill", () => {
    const html = render(withState("write", { active: true }));
    const write = html.match(/<a[^>]*href="\/new"[^>]*>/)?.[0] ?? "";

    expect(write).toContain('aria-label="نوشتن"');
    expect(write).toContain("ring-4");
    expect(write).toContain("ring-primary-soft");
    expect(write).toContain("aria-current=\"page\"");
    expect(html).not.toContain("data-bottom-nav-pill");
  });
});

describe("BottomNav primary action", () => {
  it("is a 54px primary circle with no visible label", () => {
    const html = render();
    const write = html.match(/<a[^>]*href="\/new"[^>]*>/)?.[0] ?? "";

    expect(write).toContain("size-13.5");
    expect(write).toContain("bg-primary");
    expect(write).toContain("rounded-chip");
    expect(write).toContain("active:scale-[0.92]");
    expect(html).not.toContain(">نوشتن<");
  });

  it("keeps the ring off while it is not active", () => {
    const html = render();
    const write = html.match(/<a[^>]*href="\/new"[^>]*>/)?.[0] ?? "";

    expect(write).not.toContain("ring-4");
    expect(write).not.toContain("ring-primary-soft");
  });
});

describe("BottomNav dot", () => {
  it("shows a dot with screen-reader text on a button item", () => {
    const html = render(
      withState("search", {
        dot: true,
        dotLabel: "کارهای در انتظار بررسی",
      }),
    );

    expect(html).toContain("sr-only");
    expect(html).toContain("کارهای در انتظار بررسی");
    expect(html).toContain("size-2");
    expect(html).toContain("-end-0.5");
  });

  it("shows no dot or hidden text without them", () => {
    const html = render();

    expect(html).not.toContain("sr-only");
    expect(html).not.toContain("size-2");
  });
});
