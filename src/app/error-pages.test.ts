import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import NotFound from "@/src/app/not-found";
import Forbidden, { metadata as forbiddenMetadata } from "@/src/app/403/page";
import RootError from "@/src/app/error";
import GlobalError from "@/src/app/global-error";
import DashboardNotFound from "@/src/app/dashboard/not-found";
import DashboardError from "@/src/app/dashboard/error";
import BlogError from "@/src/app/(site)/blog/error";
import CategoryError from "@/src/app/(site)/categories/[slug]/error";
import PostsError from "@/src/app/dashboard/posts/error";
import CategoriesError from "@/src/app/dashboard/admin/categories/error";
import CommentModerationError from "@/src/app/dashboard/admin/comments/error";
import StaffPostsError from "@/src/app/dashboard/admin/posts/error";
import TagsError from "@/src/app/dashboard/admin/tags/error";
import UsersError from "@/src/app/dashboard/admin/users/error";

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

vi.mock("next/font/google", () => ({
  Vazirmatn: () => ({ variable: "--font-vazirmatn" }),
  Parastoo: () => ({ variable: "--font-parastoo" }),
}));

vi.mock("server-only", () => ({}));

vi.mock("@/src/components/site/site-header", () => ({
  default: () => null,
}));
vi.mock("@/src/components/site/site-footer", () => ({
  default: () => null,
}));
vi.mock("@/src/components/site/site-bottom-nav", () => ({
  default: () => null,
  SiteBottomNavFallback: () => null,
}));

const errorProps = { error: new Error("SECRET-MESSAGE"), retry: () => {} };

describe("root not-found", () => {
  it("renders the 404 copy, search form, and home link with one main", () => {
    const html = renderToStaticMarkup(createElement(NotFound));

    expect(html.match(/<main/g)).toHaveLength(1);
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain("خطای ۴۰۴");
    expect(html).toContain("این صفحه از دفترچه جا افتاده است");
    expect(html).toContain('action="/search"');
    expect(html).toContain('name="q"');
    expect(html).toContain("بازگشت به صفحه اصلی");
    expect(html).not.toContain('href="/dashboard"');
  });
});

describe("403 page", () => {
  it("keeps noindex metadata and renders the shared 403 layout", () => {
    const html = renderToStaticMarkup(createElement(Forbidden));

    expect(forbiddenMetadata.robots).toEqual({ index: false, follow: false });
    expect(forbiddenMetadata.title).toBe("دسترسی غیرمجاز");
    expect(html.match(/<main/g)).toHaveLength(1);
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain("خطای ۴۰۳");
    expect(html).toContain("اجازه‌ی دسترسی به این صفحه را ندارید.");
    expect(html).not.toContain('href="/dashboard"');
  });
});

describe("error boundaries", () => {
  const boundaries = [
    ["root", RootError],
    ["dashboard", DashboardError],
    ["blog", BlogError],
    ["category", CategoryError],
    ["posts", PostsError],
    ["admin categories", CategoriesError],
    ["admin comments", CommentModerationError],
    ["admin posts", StaffPostsError],
    ["admin tags", TagsError],
    ["admin users", UsersError],
  ] as const;

  it.each(boundaries)("%s boundary never shows error.message", (_, Boundary) => {
    const html = renderToStaticMarkup(createElement(Boundary, errorProps));

    expect(html).not.toContain("SECRET-MESSAGE");
    expect(html).toContain("تلاش دوباره");
    expect(html.match(/<h1/g)).toHaveLength(1);
  });

  it.each(
    boundaries.filter(([name]) => name !== "root"),
  )("%s boundary renders no header or main inside its layout", (_, Boundary) => {
    const html = renderToStaticMarkup(createElement(Boundary, errorProps));

    expect(html).not.toContain("<header");
    expect(html).not.toContain("<main");
    expect(html).not.toContain("<footer");
  });
});

describe("root error and global error", () => {
  it("root error uses the 500 design and keeps a single main", () => {
    const html = renderToStaticMarkup(createElement(RootError, errorProps));

    expect(html.match(/<main/g)).toHaveLength(1);
    expect(html).toContain("خطای ۵۰۰");
    expect(html).toContain("توقف کوتاهی در تحریریه پیش آمده است");
    expect(html).toContain("تلاش دوباره");
    expect(html).toContain('href="/"');
    expect(html).not.toContain("SECRET-MESSAGE");
  });

  it("global error renders its own html/body, fonts, and 500 design", () => {
    const html = renderToStaticMarkup(createElement(GlobalError, errorProps));

    expect(html).toContain('<html lang="fa" dir="rtl"');
    expect(html).toContain("--font-vazirmatn");
    expect(html).toContain("--font-parastoo");
    expect(html).toContain("<body");
    expect(html.match(/<main/g)).toHaveLength(1);
    expect(html).toContain("خطای ۵۰۰");
    expect(html).toContain("تلاش دوباره");
    expect(html).not.toContain("SECRET-MESSAGE");
  });
});

describe("dashboard not-found", () => {
  it("renders the shared 404 layout without a second main and links to dashboard", () => {
    const html = renderToStaticMarkup(createElement(DashboardNotFound));

    expect(html).not.toContain("<header");
    expect(html).not.toContain("<main");
    expect(html).not.toContain("<footer");
    expect(html).toContain("خطای ۴۰۴");
    expect(html).toContain('href="/dashboard"');
    expect(html.match(/<h1/g)).toHaveLength(1);
  });
});
