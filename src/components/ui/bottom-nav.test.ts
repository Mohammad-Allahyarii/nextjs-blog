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

function render(
  items: BottomNavItem[] = BASE_ITEMS,
  variant?: "solid" | "glass",
): string {
  return renderToStaticMarkup(
    createElement(BottomNav, {
      label: "ناوبری پایین",
      items,
      ...(variant === undefined ? {} : { variant }),
    }),
  );
}

function indicatorTag(html: string): string {
  return html.match(/<span[^>]*data-bottom-nav-pill=""[^>]*>/)?.[0] ?? "";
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
    expect(html).toContain("rounded-chip");
    expect(html).not.toContain("rounded-card");
    expect(html).toContain("border-border");
    expect(html).toContain("bg-surface");
    expect(html).toContain("shadow-card-hover");
    expect(html).toContain('data-variant="solid"');
    expect(html).not.toContain("backdrop-blur");
    expect(html).not.toContain("color-mix");
    expect(html).toContain("z-40");
  });

  it("draws the approved glass bar only as an explicit variant", () => {
    const html = render(withState("home", { active: true }), "glass");

    expect(html).toContain('data-variant="glass"');
    expect(html).toContain("bottom-nav-glass");
    expect(html).not.toContain("bg-bottom-nav-active");
    expect(html).not.toContain("bg-gradient");
    expect(html).toContain("rounded-chip");
    expect(html).toContain("border");
    expect(html).toContain("h-bottom-bar");
    expect(html).toContain("bottom-[calc(20px+env(safe-area-inset-bottom))]");
    expect(html).toContain("bg-primary");
    expect(html).toContain("size-13.5");
    expect(html).toContain("min-h-11");
  });

  it("uses the foreground token for idle items on glass and the muted token on solid", () => {
    const glass = render(withState("home", { active: true }), "glass");
    const solid = render(withState("home", { active: true }));

    expect(glass).toContain("text-foreground hover:text-primary");
    expect(solid).toContain("text-muted-foreground hover:text-primary");
  });

  it("keeps every item at least a 44px touch target", () => {
    const html = render();

    expect(html).toContain("min-h-11");
    expect(html).toContain("min-w-11");
  });

  it("uses a content-aware grid and keeps every label on one line", () => {
    const html = render();

    expect(html).toContain(
      "grid-template-columns:repeat(5, minmax(max-content, 1fr))",
    );
    expect(html).toContain("whitespace-nowrap");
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

describe("BottomNav active item", () => {
  it("draws one shared indicator and marks only the active link", () => {
    const html = render(withState("home", { active: true }));
    const home = html.match(/<a[^>]*href="\/home"[^>]*>/)?.[0] ?? "";
    const indicator = indicatorTag(html);

    expect(home).toContain('aria-current="page"');
    expect(home).toContain("text-primary-soft-foreground");
    expect(home).not.toContain("bg-primary-soft");
    expect(home).toContain("rounded-chip");
    expect(home).toContain("h-full");
    expect(home).not.toContain("rounded-control");
    expect(html.match(/data-bottom-nav-pill/g)).toHaveLength(1);
    expect(indicator).toContain('data-visible="true"');
    expect(indicator).toContain("bg-primary-soft");
    expect(indicator).toContain("rounded-chip");
    expect(indicator).toContain("h-13.5");
  });

  it("gives the glass active link the same soft primary treatment", () => {
    const html = render(withState("blog", { active: true }), "glass");
    const blog = html.match(/<a[^>]*href="\/blog"[^>]*>/)?.[0] ?? "";
    const indicator = indicatorTag(html);

    expect(blog).toContain('aria-current="page"');
    expect(blog).toContain("text-primary-soft-foreground");
    expect(blog).not.toContain("bg-primary-soft");
    expect(indicator).toContain('data-visible="true"');
    expect(indicator).toContain("bg-primary-soft");
  });

  it("hides the shared indicator when no item is active", () => {
    const html = render();
    const indicator = indicatorTag(html);

    expect(html).not.toContain("aria-current");
    expect(html).not.toContain("text-primary-soft-foreground");
    expect(html.match(/data-bottom-nav-pill/g)).toHaveLength(1);
    expect(indicator).toContain('data-visible="false"');
  });

  it("marks the primary action with a ring and no active fill", () => {
    const html = render(withState("write", { active: true }));
    const write = html.match(/<a[^>]*href="\/new"[^>]*>/)?.[0] ?? "";
    const indicator = indicatorTag(html);

    expect(write).toContain('aria-label="نوشتن"');
    expect(write).toContain("ring-4");
    expect(write).toContain("ring-primary-soft");
    expect(write).toContain("aria-current=\"page\"");
    expect(write).not.toContain("bg-primary-soft");
    expect(html.match(/data-bottom-nav-pill/g)).toHaveLength(1);
    expect(indicator).toContain('data-visible="false"');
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
