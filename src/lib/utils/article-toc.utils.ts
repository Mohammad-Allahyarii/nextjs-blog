/** One entry of the article table of contents. */
export type ArticleTocItem = {
  /** Matches the id the Markdown renderer puts on the heading. */
  id: string;
  text: string;
  /** 0 for a top-level heading, 1 for a nested heading under it. */
  depth: 0 | 1;
};

/** Max Markdown heading level that appears in the table of contents. */
const TOC_MAX_HEADING_LEVEL = 3;

/** The id of the heading at the given 0-based order in the rendered body. */
export function getArticleHeadingId(index: number): string {
  return `article-heading-${index + 1}`;
}

// Removes inline Markdown so the label matches the rendered heading text.
function toPlainHeadingText(raw: string): string {
  return raw
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/[*_~]/g, "")
    .replace(/\\([\\`*_{}\[\]()#+\-.!])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Reads ATX headings (`#` to `###`) from Markdown source. Fenced code blocks
 * are skipped, and the ids follow the order of every heading, so they match the
 * ids that PostContent assigns while rendering.
 */
export function extractArticleHeadings(source: string): ArticleTocItem[] {
  const found: { id: string; text: string; level: number }[] = [];
  let inFence = false;
  let headingIndex = 0;

  for (const line of source.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    const match = /^ {0,3}(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (match === null) continue;

    const level = match[1]?.length ?? 0;
    const text = toPlainHeadingText(match[2] ?? "");
    const id = getArticleHeadingId(headingIndex);
    headingIndex += 1;

    if (level <= TOC_MAX_HEADING_LEVEL && text !== "") {
      found.push({ id, text, level });
    }
  }

  if (found.length === 0) return [];

  const minLevel = Math.min(...found.map((item) => item.level));

  return found.map(({ id, text, level }) => ({
    id,
    text,
    depth: level > minLevel ? 1 : 0,
  }));
}
