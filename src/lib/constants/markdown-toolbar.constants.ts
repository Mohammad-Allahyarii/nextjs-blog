export type MarkdownToolbarAction =
  | {
      id:
        | "heading-large"
        | "heading-small"
        | "bullet-list"
        | "ordered-list"
        | "quote";
      label: string;
      kind: "prefix";
      prefix: string;
    }
  | {
      id: "bold" | "link" | "code";
      label: string;
      kind: "wrap";
      before: string;
      after: string;
      placeholder: string;
    }
  | {
      id: "image";
      label: string;
      kind: "image";
    };

export const MARKDOWN_TOOLBAR_ACTIONS: readonly MarkdownToolbarAction[] = [
  { id: "heading-large", label: "عنوان بزرگ", kind: "prefix", prefix: "## " },
  {
    id: "heading-small",
    label: "عنوان کوچک",
    kind: "prefix",
    prefix: "### ",
  },
  {
    id: "bold",
    label: "پررنگ",
    kind: "wrap",
    before: "**",
    after: "**",
    placeholder: "متن پررنگ",
  },
  {
    id: "link",
    label: "پیوند",
    kind: "wrap",
    before: "[",
    after: "](https://)",
    placeholder: "متن پیوند",
  },
  { id: "bullet-list", label: "فهرست", kind: "prefix", prefix: "- " },
  {
    id: "ordered-list",
    label: "فهرست شماره‌دار",
    kind: "prefix",
    prefix: "1. ",
  },
  { id: "quote", label: "نقل‌قول", kind: "prefix", prefix: "> " },
  { id: "code", label: "کد", kind: "wrap", before: "`", after: "`", placeholder: "کد" },
  { id: "image", label: "تصویر", kind: "image" },
];
