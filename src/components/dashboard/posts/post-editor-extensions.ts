import { Heading, type Level } from "@tiptap/extension-heading";
import Image from "@tiptap/extension-image";
import { Markdown } from "@tiptap/markdown";
import { mergeAttributes, type Extensions } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

import {
  POST_CONTENT_BLOCKQUOTE_CLASSES,
  POST_CONTENT_BULLET_LIST_CLASSES,
  POST_CONTENT_CODE_CLASSES,
  POST_CONTENT_HR_CLASSES,
  POST_CONTENT_IMAGE_CLASSES,
  POST_CONTENT_LINK_CLASSES,
  POST_CONTENT_ORDERED_LIST_CLASSES,
  POST_CONTENT_PRE_CLASSES,
  getHeadingClassName,
} from "@/src/components/common/post-content";
import { isAllowedImageUrl } from "@/src/lib/utils/cloudinary.utils";
import { editorLinkSchema } from "@/src/lib/utils/editor-link.utils";

const HEADING_LEVELS: Level[] = [1, 2, 3, 4, 5, 6];
const LINK_PROTOCOLS = ["http", "https", "mailto"];
const BLOCKED_IMAGE_TEXT = "تصویر نامعتبر";
const BLOCKED_IMAGE_CLASSES = "text-body-sm text-muted-foreground";

// The published page shifts headings down by one level, so the editor applies
// the classes of the shifted level and both sides stay visually identical.
const PostHeading = Heading.extend({
  renderHTML({ node, HTMLAttributes }) {
    const level = Number(node.attrs.level);

    return [
      `h${level}`,
      mergeAttributes(HTMLAttributes, { class: getHeadingClassName(level) }),
      0,
    ];
  },
}).configure({ levels: HEADING_LEVELS });

// An image that is not one of our own uploads is still an editable node, but it
// never becomes an <img> and it shows a placeholder the author can select.
function createImageExtension(cloudName: string | undefined) {
  return Image.extend({
    renderHTML({ node, HTMLAttributes }) {
      const src = typeof node.attrs.src === "string" ? node.attrs.src : "";

      if (cloudName === undefined || !isAllowedImageUrl(src, cloudName)) {
        return ["span", { class: BLOCKED_IMAGE_CLASSES }, BLOCKED_IMAGE_TEXT];
      }

      return [
        "img",
        mergeAttributes(HTMLAttributes, { class: POST_CONTENT_IMAGE_CLASSES }),
      ];
    },
  }).configure({ allowBase64: false });
}

/**
 * Extensions of the live editor. Every element keeps the classes `PostContent`
 * uses on the published page, so the writing surface looks like the article.
 */
export function createPostEditorExtensions(
  cloudName: string | undefined,
): Extensions {
  return [
    StarterKit.configure({
      // The extended heading below replaces the StarterKit one.
      heading: false,
      underline: false,
      link: {
        openOnClick: false,
        autolink: false,
        protocols: LINK_PROTOCOLS,
        isAllowedUri: (url) => editorLinkSchema.safeParse(url).success,
        HTMLAttributes: { class: POST_CONTENT_LINK_CLASSES },
      },
      code: { HTMLAttributes: { class: POST_CONTENT_CODE_CLASSES } },
      codeBlock: {
        HTMLAttributes: { class: POST_CONTENT_PRE_CLASSES, dir: "ltr" },
      },
      blockquote: {
        HTMLAttributes: { class: POST_CONTENT_BLOCKQUOTE_CLASSES },
      },
      bulletList: {
        HTMLAttributes: { class: POST_CONTENT_BULLET_LIST_CLASSES },
      },
      orderedList: {
        HTMLAttributes: { class: POST_CONTENT_ORDERED_LIST_CLASSES },
      },
      horizontalRule: {
        HTMLAttributes: { class: POST_CONTENT_HR_CLASSES },
      },
    }),
    PostHeading,
    Markdown,
    createImageExtension(cloudName),
  ];
}
