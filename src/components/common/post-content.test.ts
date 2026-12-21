import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import PostContent from "@/src/components/common/post-content";
import { POST_CONTENT_SAMPLES } from "@/src/components/common/post-content.fixtures";
import { POST_IMAGE_TRANSFORMATION } from "@/src/lib/constants/image-upload.constants";
import { isAllowedImageUrl } from "@/src/lib/utils/cloudinary.utils";

const TEST_CLOUD_NAME = "demo";
const DELIVERY_UPLOAD_PREFIX = `https://res.cloudinary.com/${TEST_CLOUD_NAME}/image/upload/`;
const OPTIMIZED_IMAGE_PREFIX = `${DELIVERY_UPLOAD_PREFIX}${POST_IMAGE_TRANSFORMATION}/`;

beforeEach(() => {
  vi.stubEnv("CLOUDINARY_CLOUD_NAME", TEST_CLOUD_NAME);
});

afterEach(() => {
  vi.unstubAllEnvs();
});

type ParsedTag = {
  name: string;
  attributes: Record<string, string>;
};

const ALLOWED_TAGS = new Set([
  "div",
  "p",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "a",
  "span",
  "ul",
  "ol",
  "li",
  "blockquote",
  "hr",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
  "pre",
  "code",
  "img",
  "em",
  "strong",
  "del",
  "input",
  "br",
]);

const FORBIDDEN_TAGS = new Set(["script", "iframe", "style", "form", "svg"]);

const SAFE_HREF_PREFIXES = ["/", "#", "http://", "https://", "mailto:"];

const TAG_START_PATTERN = /<([a-zA-Z][^\s/>]*)/g;
const ATTRIBUTE_PATTERN =
  /([^\s"'=<>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

function render(source: string): string {
  return renderToStaticMarkup(createElement(PostContent, { source }));
}

function findTagEnd(html: string, from: number): number {
  let quote: '"' | "'" | null = null;

  for (let index = from; index < html.length; index += 1) {
    const character = html[index];

    if (quote !== null) {
      if (character === quote) {
        quote = null;
      }
      continue;
    }

    if (character === '"' || character === "'") {
      quote = character;
      continue;
    }

    if (character === ">") {
      return index;
    }
  }

  return -1;
}

function parseAttributes(raw: string): Record<string, string> {
  const attributes: Record<string, string> = {};
  ATTRIBUTE_PATTERN.lastIndex = 0;

  let match = ATTRIBUTE_PATTERN.exec(raw);
  while (match !== null) {
    const [, rawName, doubleQuoted, singleQuoted, unquoted] = match;
    attributes[rawName.toLowerCase()] =
      doubleQuoted ?? singleQuoted ?? unquoted ?? "";
    match = ATTRIBUTE_PATTERN.exec(raw);
  }

  return attributes;
}

// Only text that starts with `<` and a letter counts: escaped markup such as
// `&lt;script&gt;` is text and must not be read as a tag.
function extractTags(html: string): ParsedTag[] {
  const tags: ParsedTag[] = [];
  TAG_START_PATTERN.lastIndex = 0;

  let match = TAG_START_PATTERN.exec(html);
  while (match !== null) {
    const end = findTagEnd(html, match.index + match[0].length);

    if (end === -1) {
      break;
    }

    tags.push({
      name: match[1].toLowerCase(),
      attributes: parseAttributes(html.slice(match.index + match[0].length, end)),
    });

    TAG_START_PATTERN.lastIndex = end + 1;
    match = TAG_START_PATTERN.exec(html);
  }

  return tags;
}

function normaliseHref(href: string): string {
  return href.replace(/[\s\u0000-\u001f\u007f]/g, "").toLowerCase();
}

function isExternalHref(href: string): boolean {
  return href.startsWith("http://") || href.startsWith("https://");
}

function linkTags(source: string): ParsedTag[] {
  return extractTags(render(source)).filter((tag) => tag.name === "a");
}

describe("invariants for every sample", () => {
  for (const [id, sample] of Object.entries(POST_CONTENT_SAMPLES)) {
    it(`renders ${id} inside the allow list`, () => {
      const html = render(sample.source);
      const tags = extractTags(html);

      for (const tag of tags) {
        expect(ALLOWED_TAGS.has(tag.name), `unexpected tag <${tag.name}>`).toBe(
          true,
        );
        expect(
          FORBIDDEN_TAGS.has(tag.name),
          `forbidden tag <${tag.name}> rendered`,
        ).toBe(false);

        for (const [name, value] of Object.entries(tag.attributes)) {
          expect(name.startsWith("on"), `event handler ${name} survived`).toBe(
            false,
          );

          if (name === "src") {
            expect(tag.name, `src attribute on <${tag.name}>`).toBe("img");
            expect(
              value.startsWith(OPTIMIZED_IMAGE_PREFIX),
              `unoptimized src ${value}`,
            ).toBe(true);

            // The renderer accepts a source URL and adds our own transformation
            // segment. Removing that segment again must leave a URL that the
            // parser accepts, and nothing else may change.
            expect(
              isAllowedImageUrl(
                value.replace(OPTIMIZED_IMAGE_PREFIX, DELIVERY_UPLOAD_PREFIX),
                TEST_CLOUD_NAME,
              ),
              `unsafe src ${value}`,
            ).toBe(true);
          }

          if (name === "href") {
            const href = normaliseHref(value);
            expect(
              href === "" ||
                SAFE_HREF_PREFIXES.some((prefix) => href.startsWith(prefix)),
              `unsafe href ${value}`,
            ).toBe(true);
          }
        }

        if (tag.name === "a") {
          const href = normaliseHref(tag.attributes.href ?? "");

          if (isExternalHref(href)) {
            expect(tag.attributes.target, `target on ${href}`).toBe("_blank");

            const rel = tag.attributes.rel ?? "";
            for (const value of ["nofollow", "ugc", "noopener", "noreferrer"]) {
              expect(rel.split(/\s+/)).toContain(value);
            }
          } else {
            expect(tag.attributes.target, `target on ${href}`).toBeUndefined();
          }
        }

        if (tag.name === "img") {
          expect(
            tag.attributes.loading,
            `loading on ${tag.attributes.src}`,
          ).toBe("lazy");
          expect(
            tag.attributes.decoding,
            `decoding on ${tag.attributes.src}`,
          ).toBe("async");
          expect(
            tag.attributes.referrerpolicy,
            `referrerpolicy on ${tag.attributes.src}`,
          ).toBe("no-referrer");
        }
      }
    });
  }
});

describe("specific samples", () => {
  for (const id of [
    "javascriptLink",
    "javascriptLinkMixedCase",
    "dataLink",
    "hiddenCharInProtocol",
  ] as const) {
    it(`drops the href of ${id}`, () => {
      const anchors = linkTags(POST_CONTENT_SAMPLES[id].source).filter(
        (tag) => tag.attributes.href !== undefined,
      );

      expect(anchors).toHaveLength(0);
    });
  }

  for (const id of [
    "javascriptImage",
    "httpImage",
    "dataImage",
    "httpsImage",
    "cloudinaryOtherCloud",
    "cloudinaryTransformation",
    "cloudinaryFetch",
    "cloudinaryTraversal",
    "cloudinaryHttp",
    "cloudinaryCredentials",
    "cloudinaryPort",
    "cloudinaryQuery",
    "cloudinarySvg",
    "cloudinaryNoVersion",
    "cloudinaryLookalikeHost",
  ] as const) {
    it(`renders no image for ${id}`, () => {
      const html = render(POST_CONTENT_SAMPLES[id].source);

      expect(html).not.toContain("<img");
    });
  }

  it("renders only the allowed Cloudinary image, with the optimized URL", () => {
    const images = extractTags(
      render(POST_CONTENT_SAMPLES.cloudinaryImage.source),
    ).filter((tag) => tag.name === "img");

    expect(images).toHaveLength(1);
    expect(images[0].attributes.src).toBe(
      `${OPTIMIZED_IMAGE_PREFIX}v1700000000/blog/user1/abc123.jpg`,
    );
    expect(images[0].attributes.alt).toBe("ok");
  });

  it("renders no image when the cloud name is not configured", () => {
    vi.stubEnv("CLOUDINARY_CLOUD_NAME", "");

    const html = render(POST_CONTENT_SAMPLES.cloudinaryImage.source);

    expect(html).not.toContain("<img");
  });

  it("keeps the external link and marks it as untrusted", () => {
    const anchors = linkTags(POST_CONTENT_SAMPLES.externalLink.source);

    expect(anchors).toHaveLength(1);
    expect(anchors[0].attributes.href).toBe("https://example.com");
    expect(anchors[0].attributes.target).toBe("_blank");
  });

  it("keeps internal and hash links without a target", () => {
    const anchors = linkTags(POST_CONTENT_SAMPLES.internalAndHashLinks.source);

    expect(anchors.map((tag) => tag.attributes.href)).toEqual([
      "/dashboard",
      "#section",
    ]);
    expect(anchors.map((tag) => tag.attributes.target)).toEqual([
      undefined,
      undefined,
    ]);
  });

  it("keeps the mailto link without a target", () => {
    const anchors = linkTags(POST_CONTENT_SAMPLES.mailtoLink.source);

    expect(anchors).toHaveLength(1);
    expect(anchors[0].attributes.href).toBe("mailto:test@example.com");
    expect(anchors[0].attributes.target).toBeUndefined();
  });

  it("never turns a link title into an event handler", () => {
    const tags = extractTags(render(POST_CONTENT_SAMPLES.onclickInLinkTitle.source));

    for (const tag of tags) {
      expect(tag.attributes.onclick).toBeUndefined();
    }
  });

  it("renders the normal Persian sample with every supported block", () => {
    const html = render(POST_CONTENT_SAMPLES.normalPersian.source);
    const tags = extractTags(html);
    const names = tags.map((tag) => tag.name);

    expect(names).toContain("h2");
    expect(names).toContain("h3");
    expect(names).not.toContain("h1");
    expect(html).toMatch(/<div[^>]*>\s*<table/);
    expect(
      tags.some((tag) => tag.name === "pre" && tag.attributes.dir === "ltr"),
    ).toBe(true);
    expect(names).toContain("del");
    expect(
      tags.filter(
        (tag) => tag.name === "input" && tag.attributes.type === "checkbox",
      ),
    ).toHaveLength(2);
  });
});

describe("cloud name prop", () => {
  it("renders our image from the passed cloud name even when the env is empty", () => {
    vi.stubEnv("CLOUDINARY_CLOUD_NAME", "");

    const withPassedCloud = renderToStaticMarkup(
      createElement(PostContent, {
        source: POST_CONTENT_SAMPLES.cloudinaryImage.source,
        cloudName: TEST_CLOUD_NAME,
      }),
    );
    const withOtherCloud = renderToStaticMarkup(
      createElement(PostContent, {
        source: POST_CONTENT_SAMPLES.cloudinaryOtherCloud.source,
        cloudName: TEST_CLOUD_NAME,
      }),
    );

    expect(withPassedCloud).toContain("<img");
    expect(withPassedCloud).toContain(OPTIMIZED_IMAGE_PREFIX);
    expect(withOtherCloud).not.toContain("<img");
  });
});

describe("headings", () => {
  const cases = [
    { source: "# a", expected: "h2" },
    { source: "## a", expected: "h3" },
    { source: "### a", expected: "h4" },
    { source: "#### a", expected: "h5" },
    { source: "##### a", expected: "h6" },
    { source: "###### a", expected: "h6" },
  ];

  for (const { source, expected } of cases) {
    it(`renders ${source} as ${expected}`, () => {
      const names = extractTags(render(source)).map((tag) => tag.name);

      expect(names).toContain(expected);
      expect(names).not.toContain("h1");
    });
  }

  it("gives every heading a sequential id for the table of contents", () => {
    const html = render("# اول\n\n## دوم\n\n### سوم");

    expect(html).toContain('id="article-heading-1"');
    expect(html).toContain('id="article-heading-2"');
    expect(html).toContain('id="article-heading-3"');
  });
});
