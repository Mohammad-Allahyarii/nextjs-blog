import { POST_EXCERPT_MAX_LENGTH } from "@/src/lib/constants/post-content.constants";

const ELLIPSIS = "…";
// A cut at a word boundary is used only if it keeps at least this share of the limit.
const MIN_WORD_BOUNDARY_RATIO = 0.6;

/**
 * Turns Markdown into a short plain-text excerpt.
 * The result is plain text. It must always be rendered as text, never as HTML.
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

  const characters = Array.from(plain);
  if (characters.length <= maxLength) {
    return plain;
  }

  const cut = characters.slice(0, maxLength).join("");
  const lastSpace = cut.lastIndexOf(" ");
  const base = lastSpace > maxLength * MIN_WORD_BOUNDARY_RATIO ? cut.slice(0, lastSpace) : cut;
  return `${base.trimEnd()}${ELLIPSIS}`;
}
