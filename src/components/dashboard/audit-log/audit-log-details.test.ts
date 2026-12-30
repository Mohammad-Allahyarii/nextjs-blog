import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import AuditLogDetails from "@/src/components/dashboard/audit-log/audit-log-details";
import type { Prisma } from "@/src/generated/prisma/client";

function render(meta: Prisma.JsonValue, action?: string): string {
  return renderToStaticMarkup(createElement(AuditLogDetails, { meta, action }));
}

describe("AuditLogDetails", () => {
  it("shows Persian labels and Persian status values", () => {
    const html = render({ fromStatus: "DRAFT", toStatus: "PUBLISHED" });

    expect(html).toContain("وضعیت قبلی: پیش‌نویس");
    expect(html).toContain("وضعیت جدید: منتشرشده");
    expect(html).not.toContain("fromStatus");
    expect(html).not.toContain("DRAFT");
    expect(html).not.toContain("PUBLISHED");
  });

  it("numbers the values of a JSON array with Persian digits", () => {
    const html = render(["one", "two"]);

    expect(html).toContain("۱. one");
    expect(html).toContain("۲. two");
  });

  it("renders markup as raw text and never builds a link", () => {
    const html = render({
      note: "<script>alert(1)</script>",
      href: "javascript:alert(1)",
    });

    expect(html).toContain("&lt;script&gt;");
    expect(html).not.toContain("<script");
    expect(html).toContain("javascript:alert(1)");
    expect(html).not.toContain("href=");
  });

  it("gives an unknown key a generic Persian label without crashing", () => {
    const html = render({ note: "ok", future: { value: 1 } });

    expect(html).not.toContain("note");
    expect(html).not.toContain("future");
    expect(html).toContain("جزئیات نامشخص: ok");
  });

  it("renders markup inside an array as raw text", () => {
    const html = render(["<img src=x onerror=alert(1)>"]);

    expect(html).toContain("&lt;img");
    expect(html).not.toContain("<img");
  });

  it("moves a long meta into a details summary", () => {
    const long = "a".repeat(200);
    const html = render({ note: long });

    expect(html).toContain("<details");
    expect(html).toContain("<summary");
    expect(html).toContain(long);
  });

  it("keeps a short meta inline", () => {
    const html = render({ note: "ok" });

    expect(html).not.toContain("<details");
    expect(html).toContain("جزئیات نامشخص: ok");
  });

  it("shows a dash for a missing meta", () => {
    expect(render(null)).toContain("—");
  });

  it("shows booleans, numbers and null as Persian text", () => {
    const html = render({
      permanent: true,
      hasCover: false,
      targetId: 12,
      reason: null,
    });

    expect(html).toContain("بن دائمی: بله");
    expect(html).toContain("دارای تصویر: خیر");
    expect(html).toContain("شناسه‌ی مقصد: ۱۲");
    expect(html).toContain("دلیل: —");
  });

  it("maps a ban duration to its Persian option label", () => {
    const html = render({ durationSeconds: 604800, permanent: false });

    expect(html).toContain("مدت بن: هفت روز");
    expect(html).not.toContain("604800");
  });

  it("maps role values in a role change to Persian labels", () => {
    const html = render({ from: "user", to: "editor" }, "user:set-role");

    expect(html).toContain("از: نویسنده");
    expect(html).toContain("به: ویراستار");
    expect(html).not.toContain("editor");
  });

  it("shows a generic label for an unknown role value", () => {
    const html = render({ from: "user", to: "ghost" }, "user:set-role");

    expect(html).toContain("به: نقش نامشخص");
    expect(html).not.toContain("ghost");
  });

  it("lists a nested object with Persian labels", () => {
    const html = render(
      { requirePostApproval: { from: false, to: true } },
      "settings:update",
    );

    expect(html).toContain("تأیید مقاله:");
    expect(html).toContain("از: خیر");
    expect(html).toContain("به: بله");
    expect(html).not.toContain("requirePostApproval");
    expect(html).not.toContain("false");
  });
});
