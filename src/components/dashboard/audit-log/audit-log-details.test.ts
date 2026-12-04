import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import AuditLogDetails from "@/src/components/dashboard/audit-log/audit-log-details";
import type { Prisma } from "@/src/generated/prisma/client";

function render(meta: Prisma.JsonValue): string {
  return renderToStaticMarkup(createElement(AuditLogDetails, { meta }));
}

describe("AuditLogDetails", () => {
  it("lists the keys and values of a JSON object", () => {
    const html = render({ fromStatus: "DRAFT", toStatus: "PUBLISHED" });

    expect(html).toContain("fromStatus: DRAFT");
    expect(html).toContain("toStatus: PUBLISHED");
  });

  it("numbers the values of a JSON array", () => {
    const html = render(["one", "two"]);

    expect(html).toContain("1. one");
    expect(html).toContain("2. two");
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
    expect(html).toContain("note: ok");
  });

  it("shows a dash for a missing meta", () => {
    expect(render(null)).toContain("—");
  });
});
