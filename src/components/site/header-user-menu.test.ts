import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import HeaderUserMenu from "@/src/components/site/header-user-menu";

const state = vi.hoisted(() => ({
  session: {
    data: undefined,
    isPending: false,
  } as {
    data: { user: { name: string; image?: string | null } } | undefined;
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

vi.mock("@/src/lib/auth-client", () => ({
  authClient: {
    useSession: () => state.session,
  },
}));

beforeEach(() => {
  state.session = { data: undefined, isPending: false };
});

function render(): string {
  return renderToStaticMarkup(createElement(HeaderUserMenu));
}

describe("HeaderUserMenu", () => {
  it("shows the login link to a guest", () => {
    const html = render();

    expect(html).toContain('href="/auth"');
    expect(html).toContain("ورود / ثبت‌نام");
    expect(html).toContain("bg-primary");
    expect(html).toContain("focus-ring");
  });

  it("keeps a skeleton of the same height while the session loads", () => {
    state.session = { data: undefined, isPending: true };

    const html = render();

    expect(html).toContain("h-control-md");
    expect(html).toContain("max-lg:h-control-touch");
    expect(html).not.toContain('href="/auth"');
  });

  it("shows only the round avatar for a signed-in reader", () => {
    state.session = {
      data: { user: { name: "سارا", image: null } },
      isPending: false,
    };

    const html = render();
    const link = html.match(/<a[^>]*>/)?.[0] ?? "";
    const tokens = link.split(/\s+/);

    expect(link).toContain('href="/dashboard"');
    expect(link).toContain('aria-label="داشبورد سارا"');
    expect(tokens).toContain("rounded-full");
    expect(tokens).not.toContain("border-border");
    expect(tokens).not.toContain("bg-surface");
    expect(link).toContain("focus-ring");
    expect(link).toContain("hover:bg-surface-muted");
    expect(link).toContain("size-control-md");
    expect(link).toContain("max-lg:size-control-touch");
    expect(html).toContain("س");
    expect(html).not.toContain("ورود / ثبت‌نام");
  });
});
