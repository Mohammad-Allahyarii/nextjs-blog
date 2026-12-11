import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Editor } from "@tiptap/react";
import { describe, expect, it } from "vitest";

import PostContent from "@/src/components/common/post-content";
import { createPostEditorExtensions } from "@/src/components/dashboard/posts/post-editor-extensions";

const CLOUD_NAME = "demo";
const IMAGE_URL =
  "https://res.cloudinary.com/demo/image/upload/v1700000000/sample.jpg";

// `element: null` keeps the editor headless: the tests cover parsing and
// serialization, so no DOM is needed.
function createEditor(markdown: string): Editor {
  return new Editor({
    element: null,
    extensions: createPostEditorExtensions(CLOUD_NAME),
    content: markdown,
    contentType: "markdown",
  });
}

function toMarkdown(markdown: string): string {
  const editor = createEditor(markdown);
  const output = editor.getMarkdown();
  editor.destroy();

  return output;
}

type RenderedElement = {
  tag: string;
  attributes: Record<string, string>;
};

// The rendered tag is read from the schema spec, so the markup branches can be
// checked without mounting the editor in a DOM.
function readElement(spec: unknown): RenderedElement {
  if (!Array.isArray(spec)) {
    throw new Error("The spec is not a DOM output spec.");
  }

  const [tag, attributes] = spec;

  if (
    typeof tag !== "string" ||
    attributes === null ||
    typeof attributes !== "object" ||
    Array.isArray(attributes)
  ) {
    throw new Error("The spec has no attribute map.");
  }

  const values: Record<string, string> = {};

  for (const [key, value] of Object.entries(attributes)) {
    if (typeof value === "string") {
      values[key] = value;
    }
  }

  return { tag, attributes: values };
}

function renderImage(markdown: string): RenderedElement {
  const editor = createEditor(markdown);
  const node = editor.state.doc.firstChild;
  const toDOM = editor.schema.nodes.image.spec.toDOM;

  if (node === null || typeof toDOM !== "function") {
    editor.destroy();
    throw new Error("The image node spec is not available.");
  }

  const spec: unknown = toDOM(node);
  editor.destroy();

  return readElement(spec);
}

function renderLink(markdown: string): RenderedElement {
  const editor = createEditor(markdown);
  const mark = editor.state.doc.firstChild?.firstChild?.marks.find(
    (candidate) => candidate.type.name === "link",
  );
  const toDOM = editor.schema.marks.link.spec.toDOM;

  if (mark === undefined || typeof toDOM !== "function") {
    editor.destroy();
    throw new Error("The link mark spec is not available.");
  }

  const spec: unknown = toDOM(mark, false);
  editor.destroy();

  return readElement(spec);
}

function toDocumentJson(markdown: string): string {
  const editor = createEditor(markdown);
  const json = JSON.stringify(editor.getJSON());
  editor.destroy();

  return json;
}

const ROUND_TRIP_CASES: [string, string][] = [
  ["a level 2 heading", "## عنوان بزرگ"],
  ["a level 3 heading", "### عنوان کوچک"],
  ["bold text", "متن **پررنگ** است."],
  ["italic text", "متن *کج* است."],
  ["strikethrough text", "متن ~~خط‌خورده~~ است."],
  ["inline code", "متن `code` است."],
  ["a link", "[پیوند](https://example.com)"],
  ["a bullet list", "- یک\n- دو"],
  ["an ordered list", "1. اول\n2. دوم"],
  ["a blockquote", "> نقل‌قول"],
  ["a horizontal rule", "---"],
  ["a Persian paragraph", "این یک بند فارسی است."],
  ["an image", `![توضیح تصویر](${IMAGE_URL})`],
  ["a fenced code block", "```js\nconst a = 1;\n```"],
];

describe("createPostEditorExtensions", () => {
  it.each(ROUND_TRIP_CASES)("round-trips %s", (_label, markdown) => {
    expect(toMarkdown(markdown).trim()).toBe(markdown.trim());
  });

  it.each(ROUND_TRIP_CASES)(
    "keeps %s stable when the output is parsed again",
    (_label, markdown) => {
      const firstOutput = toMarkdown(markdown);

      expect(toDocumentJson(firstOutput)).toBe(toDocumentJson(markdown));
      expect(toMarkdown(firstOutput).trim()).toBe(firstOutput.trim());
    },
  );

  it("renders a javascript: link without its url", () => {
    // The mark keeps the parsed attribute, but the link configuration refuses
    // the protocol and the rendered anchor has an empty href.
    expect(renderLink("[متن](javascript:alert(1))")).toEqual({
      tag: "a",
      attributes: expect.objectContaining({ href: "" }),
    });
  });

  it("keeps a mailto: link", () => {
    expect(renderLink("[ایمیل](mailto:writer@example.com)").attributes.href).toBe(
      "mailto:writer@example.com",
    );
  });

  it("renders an image that is not ours as a placeholder", () => {
    expect(renderImage("![x](https://example.com/other.png)")).toEqual({
      tag: "span",
      attributes: { class: "text-body-sm text-muted-foreground" },
    });
  });

  it("renders our own Cloudinary image as an image", () => {
    expect(renderImage(`![x](${IMAGE_URL})`)).toEqual({
      tag: "img",
      attributes: expect.objectContaining({
        class: "h-auto max-w-full rounded-card",
      }),
    });
  });

  it("produces markdown that PostContent renders with the published tags", () => {
    const source = toMarkdown(
      [
        "# عنوان بزرگ",
        "",
        "## عنوان کوچک",
        "",
        "متن **پررنگ** و *کج* و `کد`.",
        "",
        "[پیوند](https://example.com)",
        "",
        "- یک",
        "- دو",
        "",
        "1. اول",
        "2. دوم",
        "",
        "> نقل‌قول",
        "",
        `![توضیح تصویر](${IMAGE_URL})`,
      ].join("\n"),
    );

    const html = renderToStaticMarkup(
      createElement(PostContent, { source, cloudName: CLOUD_NAME }),
    );

    for (const tag of [
      "<h2",
      "<h3",
      "<strong",
      "<em",
      "<a ",
      "<ul",
      "<ol",
      "<blockquote",
      "<img",
    ]) {
      expect(html).toContain(tag);
    }
  });
});
