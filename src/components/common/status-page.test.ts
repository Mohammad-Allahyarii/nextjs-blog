import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import StatusPage from "@/src/components/common/status-page";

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

describe("StatusPage", () => {
  it("renders the 404 design with an embedded search form and one main", () => {
    const html = renderToStaticMarkup(
      createElement(StatusPage, {
        art: "404",
        code: "خطای ۴۰۴",
        title: "این صفحه از دفترچه جا افتاده است",
        description: "نشانی مورد نظر پیدا نشد.",
        search: true,
        actions: [{ href: "/", label: "بازگشت به صفحه اصلی" }],
      }),
    );

    expect(html.match(/<header/g)).toHaveLength(1);
    expect(html.match(/<main/g)).toHaveLength(1);
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain('role="search"');
    expect(html).toContain('action="/search"');
    expect(html).toContain('name="q"');
    expect(html).toContain('href="/"');
    expect(html).toContain("خطای ۴۰۴");
    expect(html).toContain("این صفحه از دفترچه جا افتاده است");
  });

  it("renders the 500 design with a retry button and an outline home link", () => {
    const html = renderToStaticMarkup(
      createElement(StatusPage, {
        art: "500",
        code: "خطای ۵۰۰",
        title: "توقف کوتاهی در تحریریه پیش آمده است",
        description: "بارگذاری این صفحه با خطای موقت سرور روبه‌رو شد.",
        retry: () => {},
        actions: [{ href: "/", label: "بازگشت به صفحه اصلی", variant: "outline" }],
      }),
    );

    expect(html).toContain("تلاش دوباره");
    expect(html).toContain("بارگذاری این صفحه با خطای موقت سرور روبه‌رو شد.");
    expect(html).toContain("border-border");
    expect(html.match(/<h1/g)).toHaveLength(1);
  });

  it("keeps the shell navigation touch sized below lg and compact at lg", () => {
    const html = renderToStaticMarkup(
      createElement(StatusPage, {
        art: "404",
        code: "خطای ۴۰۴",
        title: "این صفحه از دفترچه جا افتاده است",
        description: "نشانی مورد نظر پیدا نشد.",
      }),
    );

    expect(html).toContain("h-16");
    expect(html).toContain("min-h-control-touch");
    expect(html).toContain("lg:min-h-control-sm");
    expect(html).toContain('href="/categories"');
  });

  it("keeps the art hidden from screen readers", () => {
    const html = renderToStaticMarkup(
      createElement(StatusPage, {
        art: "403",
        code: "خطای ۴۰۳",
        title: "اجازه‌ی دسترسی به این صفحه را ندارید.",
        description: "دسترسی ندارید.",
      }),
    );

    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain("<svg");
    expect(html.match(/<header/g)).toHaveLength(1);
    expect(html.match(/<main/g)).toHaveLength(1);
  });

  it("renders embedded boundaries without a second header or main", () => {
    const html = renderToStaticMarkup(
      createElement(StatusPage, {
        embedded: true,
        code: "خطا",
        title: "بارگذاری فهرست مقاله‌ها ناموفق بود.",
        description: "مشکلی در دریافت اطلاعات رخ داد.",
        retry: () => {},
      }),
    );

    expect(html).not.toContain("<header");
    expect(html).not.toContain("<main");
    expect(html).not.toContain("<footer");
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain("تلاش دوباره");
  });

  it("uses plain anchors when plainLinks is set for global-error", () => {
    const html = renderToStaticMarkup(
      createElement(StatusPage, {
        plainLinks: true,
        art: "500",
        code: "خطای ۵۰۰",
        title: "توقف کوتاهی در تحریریه پیش آمده است",
        description: "خطای موقت سرور.",
        retry: () => {},
        actions: [{ href: "/", label: "بازگشت به صفحه اصلی", variant: "outline" }],
      }),
    );

    expect(html).toContain('href="/"');
    expect(html).toContain("بازگشت به صفحه اصلی");
    expect(html).toContain("تلاش دوباره");
  });
});
