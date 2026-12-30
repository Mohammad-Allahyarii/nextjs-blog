import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import SiteBottomNav, {
  SiteBottomNavFallback,
} from "@/src/components/site/site-bottom-nav";
import { NEW_POST_PATH } from "@/src/lib/constants/post-routes.constants";

const state = vi.hoisted(() => ({
  pathname: "/",
  search: "",
  session: {
    data: undefined,
    isPending: false,
  } as {
    data: { user: { name: string } } | undefined;
    isPending: boolean;
  },
}));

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

vi.mock("next/navigation", () => ({
  usePathname: () => state.pathname,
  useSearchParams: () => new URLSearchParams(state.search),
}));

vi.mock("@/src/lib/auth-client", () => ({
  authClient: {
    useSession: () => state.session,
  },
}));

const GUEST_WRITE_HREF = `/auth?callbackURL=${encodeURIComponent(NEW_POST_PATH)}`;

beforeEach(() => {
  state.pathname = "/";
  state.search = "";
  state.session = { data: undefined, isPending: false };
});

function render(): string {
  return renderToStaticMarkup(createElement(SiteBottomNav));
}

function linkTag(html: string, href: string): string {
  return (
    html.match(
      new RegExp(
        `<a[^>]*href="${href.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*>`,
      ),
    )?.[0] ?? ""
  );
}

function searchButton(html: string): string {
  return (
    html.match(
      /<button[^>]*aria-haspopup="dialog"[^>]*>[\s\S]*?<\/button>/,
    )?.[0] ?? ""
  );
}

function labelPositions(html: string, labels: readonly string[]): number[] {
  return labels.map((label) => html.indexOf(label));
}

function indicatorTag(html: string): string {
  return html.match(/<span[^>]*data-bottom-nav-pill=""[^>]*>/)?.[0] ?? "";
}

describe("SiteBottomNav", () => {
  it("shows the five public actions in order and hides itself from md up", () => {
    const html = render();

    expect(html).toContain('aria-label="ناوبری پایین"');
    expect(html).toContain("md:hidden");
    expect(html).toContain("bottom-nav-glass");
    expect(html).toContain("start-3.5");
    expect(html).toContain("end-3.5");
    expect(html).toContain("bottom-[calc(16px+env(safe-area-inset-bottom))]");

    const positions = labelPositions(html, [
      "خانه",
      "مقالات",
      "نوشتن",
      "دسته‌ها",
      "جستجو",
    ]);
    expect(positions.every((position) => position >= 0)).toBe(true);
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);

    expect(html).toContain('href="/"');
    expect(html).toContain('href="/blog"');
    expect(html).toContain('href="/categories"');
    expect(html).not.toContain('href="/search"');
    expect(html).not.toContain("حساب");
    expect(html).not.toContain("پروفایل");
  });

  it("sends a guest to the login page for the write action", () => {
    const html = render();

    expect(html).toContain(`href="${GUEST_WRITE_HREF}"`);
  });

  it("keeps the raised centre write button with an accessible name and no visible label", () => {
    const html = render();
    const write = linkTag(html, GUEST_WRITE_HREF);

    expect(write).toContain('aria-label="نوشتن"');
    expect(write).toContain("size-13.5");
    expect(html).not.toContain(">نوشتن<");
    expect(html).not.toContain("بنویس");
  });

  it("opens the existing search dialog from the last action", () => {
    const html = render();
    const button = searchButton(html);

    expect(button).toContain('type="button"');
    expect(button).not.toContain("aria-label");
    expect(button).toContain("جستجو");
    expect(button).not.toContain("href=");
    expect(button).toContain("focus-ring");
    expect(html.match(/aria-haspopup="dialog"/g)).toHaveLength(1);
  });

  it("sends a signed-in reader to the new post page", () => {
    state.session = {
      data: { user: { name: "سارا" } },
      isPending: false,
    };

    const html = render();

    expect(html).toContain(`href="${NEW_POST_PATH}"`);
    expect(html).not.toContain(GUEST_WRITE_HREF);
  });

  it("keeps the editor link while the session is still loading", () => {
    state.session = { data: undefined, isPending: true };

    const html = render();

    expect(html).toContain(`href="${NEW_POST_PATH}"`);
    expect(html).not.toContain(GUEST_WRITE_HREF);
  });
});

describe("SiteBottomNav active state", () => {
  it("marks the home link with the soft primary pill", () => {
    const html = render();
    const home = linkTag(html, "/");

    expect(home).toContain('aria-current="page"');
    expect(home).toContain("text-primary-soft-foreground");
    expect(home).not.toContain("text-background");
    expect(home).not.toContain("bg-primary-soft");
    expect(home).not.toContain("dark:");
    expect(indicatorTag(html)).toContain('data-visible="true"');
    expect(indicatorTag(html)).toContain("bg-primary-soft");
    expect(indicatorTag(html)).not.toContain("bg-foreground");
  });

  it("marks the categories link on its page and below it", () => {
    state.pathname = "/categories";
    expect(linkTag(render(), "/categories")).toContain('aria-current="page"');

    state.pathname = "/categories/react";
    const html = render();
    expect(linkTag(html, "/categories")).toContain('aria-current="page"');
    expect(linkTag(html, "/categories")).toContain(
      "text-primary-soft-foreground",
    );
    expect(indicatorTag(html)).toContain('data-visible="true"');
  });

  it("marks the articles link on the blog and its child routes", () => {
    state.pathname = "/blog";
    expect(linkTag(render(), "/blog")).toContain('aria-current="page"');

    state.pathname = "/blog/hello";
    const html = render();
    expect(linkTag(html, "/blog")).toContain('aria-current="page"');
    expect(linkTag(html, "/blog")).toContain("text-primary-soft-foreground");
    expect(indicatorTag(html)).toContain('data-visible="true"');
    expect(linkTag(html, "/")).not.toContain("aria-current");
  });

  it("marks the categories link on category child routes only", () => {
    state.pathname = "/categories/react";

    const html = render();

    expect(linkTag(html, "/categories")).toContain('aria-current="page"');
    expect(linkTag(html, "/blog")).not.toContain("aria-current");
  });

  it("marks the write action and hides the indicator on the editor page", () => {
    state.pathname = NEW_POST_PATH;
    state.session = { data: { user: { name: "سارا" } }, isPending: false };

    const html = render();
    const write = linkTag(html, NEW_POST_PATH);

    expect(write).toContain("ring-[5px]");
    expect(write).toContain("ring-primary-soft");
    expect(write).toContain("rotate-6");
    expect(write).toContain('aria-current="page"');
    expect(write).not.toContain("bg-primary-soft");
    expect(indicatorTag(html)).toContain('data-visible="false"');
    expect(html.match(/data-bottom-nav-pill/g)).toHaveLength(1);
  });

  it("hides the indicator when no route matches a bar item", () => {
    state.pathname = "/search";

    const html = render();

    expect(html).not.toContain("aria-current");
    expect(html).not.toContain("text-primary-soft-foreground");
    expect(indicatorTag(html)).toContain('data-visible="false"');
  });
});

describe("SiteBottomNavFallback", () => {
  it("renders the same bar with no active state", () => {
    const html = renderToStaticMarkup(createElement(SiteBottomNavFallback));

    expect(html).toContain("خانه");
    expect(html).toContain("مقالات");
    expect(html).toContain('aria-label="نوشتن"');
    expect(html).toContain("دسته‌ها");
    expect(html).toContain("جستجو");
    expect(html).not.toContain("حساب");
    expect(html).toContain("bottom-nav-glass");
    expect(html).toContain(`href="${NEW_POST_PATH}"`);
    expect(html).toContain('href="/"');
    expect(html).toContain('href="/blog"');
    expect(html).toContain('href="/categories"');
    expect(html).toContain('aria-haspopup="dialog"');
    expect(html).not.toContain("aria-current");
    expect(indicatorTag(html)).toContain('data-visible="false"');
    expect(html.match(/data-bottom-nav-pill/g)).toHaveLength(1);
  });
});
