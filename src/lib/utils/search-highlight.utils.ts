export type SearchHighlightSegment = {
  text: string;
  highlighted: boolean;
};

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Splits a text into plain and matched parts for the search result cards. Every
 * search word is matched case-insensitively, longest first, and no markup is
 * added here: the caller renders the parts as text.
 */
export function splitSearchHighlights(
  text: string,
  words: readonly string[],
): SearchHighlightSegment[] {
  if (text === "") return [];

  const terms = Array.from(
    new Set(words.map((word) => word.trim()).filter((word) => word !== "")),
  )
    .sort((a, b) => b.length - a.length)
    .map(escapeRegExp);

  if (terms.length === 0) return [{ text, highlighted: false }];

  const pattern = new RegExp(terms.join("|"), "giu");
  const segments: SearchHighlightSegment[] = [];
  let cursor = 0;

  for (const match of text.matchAll(pattern)) {
    const index = match.index;
    if (index === undefined || match[0] === "") continue;

    if (index > cursor) {
      segments.push({ text: text.slice(cursor, index), highlighted: false });
    }

    segments.push({ text: match[0], highlighted: true });
    cursor = index + match[0].length;
  }

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), highlighted: false });
  }

  return segments;
}
