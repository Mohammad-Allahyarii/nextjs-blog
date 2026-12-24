import type { Element, Root } from "hast";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";

import { POST_CONTENT_SANITIZE_SCHEMA } from "@/src/lib/constants/post-content.constants";
import { getArticleHeadingId } from "@/src/lib/utils/article-toc.utils";
import {
  buildOptimizedImageUrl,
  getCloudinaryCloudName,
  isAllowedImageUrl,
} from "@/src/lib/utils/cloudinary.utils";
import { cn } from "@/src/lib/utils/ui.utils";

export type PostContentProps = {
  source: string;
  className?: string;
  /** Cloud name of our own Cloudinary account. Falls back to the environment when it is not passed. */
  cloudName?: string;
};

// Layout only: the wrapper inherits the page direction and never sets `dir`.
// Exported so the editor's writing surface can reuse the published typography.
const POST_CONTENT_BASE_CLASSES =
  "flex flex-col gap-8 break-words text-foreground [&_input[type=checkbox]]:me-2";

export const POST_CONTENT_WRAPPER_CLASSES = `${POST_CONTENT_BASE_CLASSES} text-body-lg`;

// The writing surface uses the article face and the article body scale, so the
// author sees the same typography as the published article.
export const POST_EDITOR_CONTENT_CLASSES = `${POST_CONTENT_BASE_CLASSES} font-article text-body-article scroll-mt-editor [&_*]:scroll-mt-editor`;

export const POST_CONTENT_LINK_CLASSES =
  "text-primary underline underline-offset-4";

export const POST_CONTENT_IMAGE_CLASSES = "h-auto max-w-full rounded-card";

const EXTERNAL_URL_PATTERN = /^https?:\/\//i;
const EXTERNAL_LINK_REL = "nofollow ugc noopener noreferrer";

// The page title is the only h1, so every Markdown heading moves one level down.
const HEADING_BASE_CLASSES = "font-bold text-foreground";

const HEADING_CLASSES = {
  h2: cn(HEADING_BASE_CLASSES, "text-headline-md md:text-headline-lg"),
  h3: cn(HEADING_BASE_CLASSES, "text-headline-md"),
  h4: cn(HEADING_BASE_CLASSES, "text-title-lg"),
  h5: cn(HEADING_BASE_CLASSES, "text-title-md"),
  h6: cn(HEADING_BASE_CLASSES, "text-body-lg"),
} as const;

/** Classes the published page gives to a Markdown heading of the given level. */
export function getHeadingClassName(markdownLevel: number): string {
  const shifted = Math.min(Math.max(markdownLevel, 1) + 1, 6);

  if (shifted === 2) return HEADING_CLASSES.h2;
  if (shifted === 3) return HEADING_CLASSES.h3;
  if (shifted === 4) return HEADING_CLASSES.h4;
  if (shifted === 5) return HEADING_CLASSES.h5;

  return HEADING_CLASSES.h6;
}

export const POST_CONTENT_PRE_CLASSES =
  "overflow-x-auto rounded-card bg-surface-muted p-5 text-sm leading-6 font-mono [&>code]:bg-transparent [&>code]:p-0 [&>code]:rounded-none";

export const POST_CONTENT_CODE_CLASSES =
  "rounded bg-surface-muted px-1.5 py-0.5 font-mono text-[0.9em] [unicode-bidi:isolate]";

export const POST_CONTENT_BULLET_LIST_CLASSES =
  "flex flex-col gap-3.5 ps-6 list-disc";

export const POST_CONTENT_ORDERED_LIST_CLASSES =
  "flex flex-col gap-3.5 ps-6 list-decimal";

export const POST_CONTENT_BLOCKQUOTE_CLASSES =
  "rounded-card border-s-4 border-primary bg-surface-muted p-6 text-headline-sm font-medium text-foreground";

export const POST_CONTENT_HR_CLASSES = "border-border";

const TH_CLASSES = "border border-border bg-surface-muted px-3 py-2 text-start font-semibold";
const TD_CLASSES = "border border-border px-3 py-2 text-start";

function PostLink({ href, children }: ComponentPropsWithoutRef<"a">) {
  // The sanitizer removes an unsafe href, so the text still has to render.
  if (!href) {
    return <span>{children}</span>;
  }

  if (EXTERNAL_URL_PATTERN.test(href)) {
    return (
      <a
        className={POST_CONTENT_LINK_CLASSES}
        href={href}
        rel={EXTERNAL_LINK_REL}
        target="_blank"
      >
        {children}
      </a>
    );
  }

  return (
    <a className={POST_CONTENT_LINK_CLASSES} href={href}>
      {children}
    </a>
  );
}

function PostTable({ children }: { children?: ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">{children}</table>
    </div>
  );
}

// Any image that is not one of our own Cloudinary uploads renders nothing at all.
// The cloud name is resolved by the caller, so the editor preview can pass the
// same value the server reads from the environment.
function PostImage({
  src,
  alt,
  cloudName,
}: ComponentPropsWithoutRef<"img"> & { cloudName: string | undefined }) {
  if (typeof src !== "string" || cloudName === undefined) {
    return null;
  }

  if (!isAllowedImageUrl(src, cloudName)) {
    return null;
  }

  const optimizedSrc = buildOptimizedImageUrl(src, cloudName);

  if (optimizedSrc === null) {
    return null;
  }

  return (
    // The URL is already an optimized Cloudinary delivery URL, so next/image is not needed.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={optimizedSrc}
      alt={alt ?? ""}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      className={POST_CONTENT_IMAGE_CLASSES}
    />
  );
}

const HEADING_TAGS = new Set(["h1", "h2", "h3", "h4", "h5", "h6"]);

// Runs after the sanitizer, so the ids it writes are never stripped or prefixed.
// The order matches extractArticleHeadings, which builds the table of contents.
function rehypeArticleHeadingIds() {
  return (tree: Root) => {
    let index = 0;

    function visit(node: Root | Element) {
      if (node.type === "element" && HEADING_TAGS.has(node.tagName)) {
        node.properties = { ...node.properties, id: getArticleHeadingId(index) };
        index += 1;
      }

      if ("children" in node) {
        for (const child of node.children) {
          if (child.type === "element") visit(child);
        }
      }
    }

    visit(tree);
  };
}

function headingIdProps(node: Element | undefined): { id?: string } {
  const id = node?.properties?.id;
  return typeof id === "string" ? { id } : {};
}

const BASE_COMPONENTS: Components = {
  a: PostLink,
  h1: ({ children, node }) => (
    <h2 {...headingIdProps(node)} className={getHeadingClassName(1)}>
      {children}
    </h2>
  ),
  h2: ({ children, node }) => (
    <h3 {...headingIdProps(node)} className={getHeadingClassName(2)}>
      {children}
    </h3>
  ),
  h3: ({ children, node }) => (
    <h4 {...headingIdProps(node)} className={getHeadingClassName(3)}>
      {children}
    </h4>
  ),
  h4: ({ children, node }) => (
    <h5 {...headingIdProps(node)} className={getHeadingClassName(4)}>
      {children}
    </h5>
  ),
  h5: ({ children, node }) => (
    <h6 {...headingIdProps(node)} className={getHeadingClassName(5)}>
      {children}
    </h6>
  ),
  h6: ({ children, node }) => (
    <h6 {...headingIdProps(node)} className={getHeadingClassName(6)}>
      {children}
    </h6>
  ),
  ul: ({ children }) => (
    <ul className={POST_CONTENT_BULLET_LIST_CLASSES}>{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className={POST_CONTENT_ORDERED_LIST_CLASSES}>{children}</ol>
  ),
  blockquote: ({ children }) => (
    <blockquote className={POST_CONTENT_BLOCKQUOTE_CLASSES}>
      {children}
    </blockquote>
  ),
  hr: () => <hr className={POST_CONTENT_HR_CLASSES} />,
  table: PostTable,
  th: ({ children }) => <th className={TH_CLASSES}>{children}</th>,
  td: ({ children }) => <td className={TD_CLASSES}>{children}</td>,
  pre: ({ children }) => (
    <pre className={POST_CONTENT_PRE_CLASSES} dir="ltr">
      {children}
    </pre>
  ),
  code: ({ children }) => (
    <code className={POST_CONTENT_CODE_CLASSES}>{children}</code>
  ),
};

// Only `img` depends on the cloud name, so the map is extended per render
// instead of staying a module constant.
function createComponents(cloudName: string | undefined): Components {
  return {
    ...BASE_COMPONENTS,
    img: ({ src, alt }) => (
      <PostImage src={src} alt={alt} cloudName={cloudName} />
    ),
  };
}

export default function PostContent({
  source,
  className,
  cloudName,
}: PostContentProps) {
  const resolvedCloudName = cloudName ?? getCloudinaryCloudName();

  return (
    <div className={cn(POST_CONTENT_WRAPPER_CLASSES, className)}>
      <ReactMarkdown
        components={createComponents(resolvedCloudName)}
        rehypePlugins={[
          [rehypeSanitize, POST_CONTENT_SANITIZE_SCHEMA],
          rehypeArticleHeadingIds,
        ]}
        remarkPlugins={[remarkGfm]}
      >
        {source}
      </ReactMarkdown>
    </div>
  );
}
