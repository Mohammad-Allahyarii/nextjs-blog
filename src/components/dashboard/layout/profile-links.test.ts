import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import MobileShell from "@/src/components/dashboard/layout/mobile-shell";
import Topbar from "@/src/components/dashboard/layout/topbar";
import UserCard from "@/src/components/dashboard/layout/user-card";
import MoreSheet from "@/src/components/dashboard/layout/more-sheet";

const PROFILE_HREF = "/dashboard/settings/profile";
const PROFILE_LABEL = "تنظیمات پروفایل";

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
  usePathname: () => "/dashboard",
}));

vi.mock("next-themes", () => ({
  useTheme: () => ({ theme: "system", setTheme: () => {} }),
}));

vi.mock("@bprogress/next/app", () => ({
  useRouter: () => ({ push: () => {}, refresh: () => {} }),
}));

vi.mock("@/src/lib/auth-client", () => ({
  authClient: { signOut: () => Promise.resolve() },
}));

function profileLink(html: string): string {
  return (
    html.match(
      new RegExp(
        `<a[^>]*href="${PROFILE_HREF.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*>.*?</a>`,
        "s",
      ),
    )?.[0] ?? ""
  );
}

describe("Dashboard profile links", () => {
  it("turns the topbar avatar into a profile link and drops the search button", () => {
    const html = renderToStaticMarkup(
      createElement(Topbar, {
        userName: "علی محمدی",
        userImage: null,
        notifications: null,
      }),
    );
    const link = profileLink(html);

    expect(link).toContain(`aria-label="${PROFILE_LABEL}"`);
    expect(link).toContain("focus-ring");
    expect(link).toContain("hover:");
    expect(link).toContain("ع");
    expect(html).not.toContain("جستجو");
    expect(html).not.toContain('aria-label="جستجو"');
  });

  it("turns the mobile shell avatar into a profile link", () => {
    const html = renderToStaticMarkup(
      createElement(MobileShell, {
        userName: "علی محمدی",
        userImage: null,
        notifications: null,
      }),
    );
    const link = profileLink(html);

    expect(link).toContain(`aria-label="${PROFILE_LABEL}"`);
    expect(link).toContain("focus-ring");
    expect(link).toContain("hover:");
    expect(link).toContain("ع");
  });

  it("wraps avatar, name and role in one link and keeps logout outside", () => {
    const html = renderToStaticMarkup(
      createElement(UserCard, {
        user: { name: "علی محمدی", image: null, role: "admin" },
      }),
    );
    const link = profileLink(html);

    expect(link).toContain("علی محمدی");
    expect(link).toContain("نویسنده / مدیر سامانه");
    expect(link).toContain(`aria-label="${PROFILE_LABEL}"`);
    expect(link).toContain("focus-ring");
    expect(link).not.toContain("hover:bg-surface-muted");
    expect(link).not.toContain('aria-label="خروج"');
    expect(link).not.toContain("<button");

    const logout = html.match(/<button[^>]*aria-label="خروج"[^>]*>/)?.[0] ?? "";
    expect(logout).not.toBe("");
  });

  it("keeps the same profile link inside the mobile more sheet", () => {
    const html = renderToStaticMarkup(
      createElement(MoreSheet, {
        open: false,
        onClose: () => {},
        groups: [],
        userCard: createElement(UserCard, {
          user: { name: "علی محمدی", image: null, role: "user" },
        }),
      }),
    );

    expect(html).toContain("<dialog");
    expect(html).toContain('data-bottom-sheet=""');
    expect(html).toContain('aria-label="بیشتر"');
    expect(profileLink(html)).toContain(`aria-label="${PROFILE_LABEL}"`);
    expect(html).toContain('aria-label="خروج"');
  });
});
