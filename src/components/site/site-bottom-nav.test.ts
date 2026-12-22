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
    html.match(new RegExp(`<a[^>]*href="${href.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*>`))?.[0] ??
    ""
  );
}

describe("SiteBottomNav", () => {
  it("shows the five public actions and hides itself from md up", () => {
    const html = render();

    expect(html).toContain('aria-label="ناوبری پایین"');
    expect(html).toContain("md:hidden");
    expect(html).toContain("خانه");
    expect(html).toContain("مقالات");
    expect(html).toContain("نوشتن");
    expect(html).toContain("دسته‌ها");
    expect(html).toContain("جستجو");
    expect(html).toContain('href="/"');
    expect(html).toContain('href="/blog"');
    expect(html).toContain('href="/categories"');
  });

  it("sends a guest to the login page for the write action", () => {
    const html = render();

    expect(html).toContain(`href="${GUEST_WRITE_HREF}"`);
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

  it("links the search action to the search page", () => {
    const html = render();

    expect(linkTag(html, "/search")).not.toBe("");
    expect(html).toContain("جستجو");
    expect(html).not.toContain('aria-haspopup="dialog"');
  });
});

describe("SiteBottomNav active state", () => {
  it("marks the home link on the home page", () => {
    const html = render();

    expect(linkTag(html, "/")).toContain('aria-current="page"');
    expect(html).toContain("data-bottom-nav-pill");
  });

  it("keeps the blog link active on an article page", () => {
    state.pathname = "/blog/my-post";

    const html = render();

    expect(linkTag(html, "/blog")).toContain('aria-current="true"');
    expect(linkTag(html, "/")).not.toContain("aria-current");
  });

  it("marks the categories link on its page", () => {
    state.pathname = "/categories";

    const html = render();

    expect(linkTag(html, "/categories")).toContain('aria-current="page"');
  });

  it("marks the search link on the search page", () => {
    state.pathname = "/search";

    const html = render();

    expect(linkTag(html, "/search")).toContain('aria-current="page"');
  });

  it("marks the write action and hides the pill on the editor page", () => {
    state.pathname = NEW_POST_PATH;
    state.session = { data: { user: { name: "سارا" } }, isPending: false };

    const html = render();

    expect(linkTag(html, NEW_POST_PATH)).toContain("ring-4");
    expect(html).not.toContain("data-bottom-nav-pill");
  });
});

describe("SiteBottomNavFallback", () => {
  it("renders the same bar with no active state", () => {
    const html = renderToStaticMarkup(createElement(SiteBottomNavFallback));

    expect(html).toContain("خانه");
    expect(html).toContain("مقالات");
    expect(html).toContain("دسته‌ها");
    expect(html).toContain("جستجو");
    expect(html).toContain(`href="${NEW_POST_PATH}"`);
    expect(html).not.toContain("aria-current");
    expect(html).not.toContain("data-bottom-nav-pill");
  });
});
