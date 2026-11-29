import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import PostFormNotice from "@/src/components/dashboard/posts/post-form-notice";

type NoticeProps = ComponentProps<typeof PostFormNotice>;
type NoticeTone = NoticeProps["tone"];

// React 19 types require children in the props object when there is no JSX.
function noticeProps(tone: NoticeTone): NoticeProps {
  return {
    tone,
    title: "عنوان اخطار",
    children: createElement("span", null, "متن توضیح"),
  };
}

function render(tone: NoticeTone): string {
  return renderToStaticMarkup(createElement(PostFormNotice, noticeProps(tone)));
}

describe("PostFormNotice", () => {
  it("renders the title, the children and the note role", () => {
    const html = render("warning");

    expect(html).toContain('role="note"');
    expect(html).toContain("عنوان اخطار");
    expect(html).toContain("متن توضیح");
  });

  it("uses a different background token per tone", () => {
    expect(render("warning")).toContain("bg-warning-soft");
    expect(render("danger")).toContain("bg-danger-soft");
    expect(render("info")).toContain("bg-surface-muted");
  });
});
