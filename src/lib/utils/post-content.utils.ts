import { POST_EXCERPT_MAX_LENGTH } from "@/src/lib/constants/post-content.constants";

const ELLIPSIS = "…";
const HALF_SPACE = "\u200c";
// A cut at a word boundary is used only if it keeps at least this share of the limit.
const MIN_WORD_BOUNDARY_RATIO = 0.6;
const READING_WORDS_PER_MINUTE = 200;
// A counted word has at least one letter or digit, so a token of only Markdown
// punctuation is skipped.
const WORD_CHARACTER = /[\p{L}\p{N}]/u;

/**
 * Turns Markdown into a short plain-text excerpt.
 * The result is plain text. It must always be rendered as text, never as HTML.
 * The ellipsis is part of the limit, so the result never exceeds maxLength.
 */
export function buildExcerpt(
  markdown: string,
  maxLength: number = POST_EXCERPT_MAX_LENGTH,
): string {
  const plain = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/~~~[\s\S]*?~~~/g, " ")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]*>/g, " ")
    .replace(/^\s{0,3}#{1,6}\s+/gm, "")
    .replace(/^\s{0,3}>\s?/gm, "")
    .replace(/^\s*(?:[-*+]|\d+\.)\s+(?:\[[ xX]\]\s+)?/gm, "")
    .replace(/^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/gm, " ")
    .replace(/^[\s:|-]+$/gm, " ")
    .replace(/[*_~`|]+/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (plain.length <= maxLength) {
    return plain;
  }

  if (maxLength <= 0) {
    return "";
  }

  if (maxLength === 1) {
    return ELLIPSIS;
  }

  // One character of the limit belongs to the ellipsis. Iterating over code
  // points keeps a surrogate pair whole; the length check keeps the UTF-16
  // length (what the schema and the textarea count) inside the same limit.
  const budget = maxLength - 1;
  let cut = "";

  for (const character of Array.from(plain)) {
    if (cut.length + character.length > budget) {
      break;
    }

    cut += character;
  }

  const lastSpace = cut.lastIndexOf(" ");
  const wordCut =
    lastSpace > budget * MIN_WORD_BOUNDARY_RATIO
      ? cut.slice(0, lastSpace)
      : cut;

  // A word cut must not leave a dangling half-space (ZWNJ) before the ellipsis.
  const base = wordCut.trimEnd().replace(new RegExp(`${HALF_SPACE}+$`, "u"), "");

  return base === "" ? ELLIPSIS : `${base}${ELLIPSIS}`;
}

/**
 * Counts the words a reader really reads, then rounds them up to whole minutes.
 * Images and bare URLs are not read, a link is read by its text, and code is
 * read because the reader sees it.
 */
export function calculateReadingTime(markdown: string): number {
  const readable = markdown
    // Images come first: their syntax also matches the link pattern below.
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    // A link keeps its text and drops the target.
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    // Fence lines carry the marker and the language name; the code under them stays.
    .replace(/^[ \t]*(?:`{3,}|~{3,})[^\n]*$/gm, " ")
    // A tag is markup, not text.
    .replace(/<[^>]*>/g, " ")
    // A bare URL is not a word the reader reads.
    .replace(/https?:\/\/\S+/g, " ");

  const words = readable
    .split(/\s+/)
    .filter((token) => WORD_CHARACTER.test(token)).length;

  // A short post still takes a minute to open and read.
  return Math.max(1, Math.ceil(words / READING_WORDS_PER_MINUTE));
}
