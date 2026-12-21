import { describe, expect, it } from "vitest";

import {
  extractArticleHeadings,
  getArticleHeadingId,
} from "@/src/lib/utils/article-toc.utils";

describe("getArticleHeadingId", () => {
  it("numbers the ids from one", () => {
    expect(getArticleHeadingId(0)).toBe("article-heading-1");
    expect(getArticleHeadingId(4)).toBe("article-heading-5");
  });
});

describe("extractArticleHeadings", () => {
  it("collects top-level and nested headings in order", () => {
    const headings = extractArticleHeadings(
      "## یکی\n\nمتن\n\n### زیربخش\n\n## دوم",
    );

    expect(headings).toEqual([
      { id: "article-heading-1", text: "یکی", depth: 0 },
      { id: "article-heading-2", text: "زیربخش", depth: 1 },
      { id: "article-heading-3", text: "دوم", depth: 0 },
    ]);
  });

  it("skips headings inside fenced code blocks", () => {
    const headings = extractArticleHeadings(
      "# عنوان\n\n```md\n## داخل کد\n```\n\n## بعدی",
    );

    expect(headings.map((item) => item.text)).toEqual(["عنوان", "بعدی"]);
    // Code lines are never rendered as headings, so they do not take an id.
    expect(headings.map((item) => item.id)).toEqual([
      "article-heading-1",
      "article-heading-2",
    ]);
  });

  it("returns nothing for content without headings", () => {
    expect(extractArticleHeadings("فقط یک پاراگراف ساده.")).toEqual([]);
  });

  it("strips inline Markdown from the label", () => {
    const headings = extractArticleHeadings(
      "## **نوشتن** با [پیوند](/x) و `کد`",
    );

    expect(headings[0]?.text).toBe("نوشتن با پیوند و کد");
  });

  it("ignores deeper headings after the third level", () => {
    const headings = extractArticleHeadings("## سرتیتر\n\n#### ریزعنوان");

    expect(headings).toHaveLength(1);
    expect(headings[0]?.text).toBe("سرتیتر");
  });
});
