import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import StatusTabs, {
  type StatusTabItem,
} from "@/src/components/ui/status-tabs";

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

const ITEMS: StatusTabItem[] = [
  { key: "pending", label: "در انتظار", href: "/comments", active: false },
  {
    key: "approved",
    label: "تأییدشده",
    href: "/comments?status=APPROVED",
    active: true,
    count: 12,
  },
  {
    key: "spam",
    label: "هرزنامه",
    href: "/comments?status=SPAM",
    active: false,
  },
];

function render(items: StatusTabItem[] = ITEMS): string {
  return renderToStaticMarkup(
    createElement(StatusTabs, { ariaLabel: "وضعیت دیدگاه‌ها", items }),
  );
}

describe("StatusTabs", () => {
  it("renders a labelled scrollable nav with one link per item", () => {
    const html = render();

    expect(html).toContain("<nav");
    expect(html).toContain('aria-label="وضعیت دیدگاه‌ها"');
    expect(html).toContain("no-scrollbar");
    expect(html).toContain("min-h-control-touch");
    expect(html).toContain("py-4");
    expect(html).not.toContain("h-11");
    expect(html.match(/<a /g)).toHaveLength(3);
  });

  it("marks only the active item with aria-current and the active style", () => {
    const html = render();
    const active =
      html.match(/<a[^>]*aria-current="page"[^>]*>[\s\S]*?<\/a>/)?.[0] ?? "";

    expect(html.match(/aria-current="page"/g)).toHaveLength(1);
    expect(active).toContain("تأییدشده");
    expect(active).toContain("bg-primary-soft");
    expect(active).toContain("text-primary-soft-foreground");
  });

  it("keeps the given hrefs and shows the count in Persian digits", () => {
    const html = render();

    expect(html).toContain('href="/comments"');
    expect(html).toContain('href="/comments?status=APPROVED"');
    expect(html).toContain('href="/comments?status=SPAM"');
    expect(html).toContain("۱۲");
  });

  it("renders no count when it is missing", () => {
    const html = render();
    const pending =
      html.match(/<a[^>]*href="\/comments"[^>]*>[\s\S]*?<\/a>/)?.[0] ?? "";

    expect(pending).not.toContain("text-label-sm");
    expect(pending).not.toContain("bg-primary-soft");
  });
});
