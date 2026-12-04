import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import AdminSignupChart from "@/src/components/dashboard/admin/admin-signup-chart";
import {
  MAX_BAR_HEIGHT,
  MIN_BAR_HEIGHT,
} from "@/src/lib/utils/admin-overview-chart";
import { formatDate } from "@/src/lib/utils/format-date";

function createPoints(counts: number[]) {
  return counts.map((count, index) => {
    const date = new Date(Date.UTC(2026, 10, 1 + index));
    return { day: date.toISOString().slice(0, 10), count };
  });
}

function render(counts: number[]): string {
  return renderToStaticMarkup(
    createElement(AdminSignupChart, { points: createPoints(counts) }),
  );
}

function countMatches(html: string, pattern: RegExp): number {
  return (html.match(pattern) ?? []).length;
}

describe("AdminSignupChart", () => {
  it("renders a 30 row screen reader table plus its header", () => {
    const html = render(Array.from({ length: 30 }, () => 1));

    expect(countMatches(html, /<tr/g)).toBe(31);
    expect(html).toContain("روز");
    expect(html).toContain("تعداد");
  });

  it("renders 30 bars with a Jalali date and a count in every title", () => {
    const counts = Array.from({ length: 30 }, (_, index) => index);
    const html = render(counts);
    const points = createPoints(counts);

    expect(countMatches(html, /rounded-t-control/g)).toBe(30);
    expect(html).toContain(
      `title="${formatDate(points[0].day)} — ۰"`,
    );
    expect(html).toContain(
      `title="${formatDate(points[29].day)} — ۲۹"`,
    );
  });

  it("keeps the oldest day before today in the DOM, so RTL draws it right", () => {
    const points = createPoints(Array.from({ length: 30 }, () => 1));
    const html = render(Array.from({ length: 30 }, () => 1));

    expect(html.indexOf(formatDate(points[0].day))).toBeLessThan(
      html.indexOf(formatDate(points[29].day)),
    );
  });

  it("gives the tallest bar the maximum height and the others a visible one", () => {
    const html = render([0, 1, 2, 4]);

    expect(html).toContain(`height:${MAX_BAR_HEIGHT}%`);
    expect(html).toContain(`height:${MIN_BAR_HEIGHT}%`);
  });

  it("gives every bar a minimum height when all counts are zero", () => {
    const html = render(Array.from({ length: 30 }, () => 0));

    expect(countMatches(html, new RegExp(`height:${MIN_BAR_HEIGHT}%`, "g"))).toBe(
      30,
    );
    expect(html).not.toContain("NaN");
  });

  it("keeps the bars out of the accessibility tree and the table in it", () => {
    const html = render(Array.from({ length: 30 }, () => 1));

    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain("<caption>");
    expect(html).toContain("مجموع");
  });
});
