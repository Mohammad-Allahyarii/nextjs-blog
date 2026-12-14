// Tag name and key rules.
// Imported by both the browser and the server, so it must stay dependency free.
//
// Display name: what the reader sees. Key: the normalized form that is stored in
// Tag.slug and TagAlias.key, so one tag can be found under several spellings.

export const TAG_NAME_MIN_LENGTH = 1;
export const TAG_NAME_MAX_LENGTH = 40;
// A key is the lowercased name, so it can never be longer than the name.
export const TAG_KEY_MAX_LENGTH = TAG_NAME_MAX_LENGTH;

// Control characters and bidi marks can reorder or hide text, so they never
// reach a display name. The half-space (U+200C) is not in this set.
const CONTROL_AND_BIDI = /[\p{Cc}\u200e\u200f\u061c\u202a-\u202e\u2066-\u2069]/gu;
const SPACE_RUNS = /\s+/gu;
const LEADING_HASH = /^#/u;
const ARABIC_LETTERS = /[يك]/g;
const HAS_LETTER_OR_DIGIT = /[\p{L}\p{N}]/u;

// Key rules.
const TATWEEL_AND_DIACRITICS = /[\u0640\u064b-\u0652\u0670]/gu;
const KEY_SEPARATORS = /[ \u200c_-]+/gu;

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const LATIN_DIGITS = "0123456789";

/** Both commas separate two tags in one input. */
export const TAG_SEPARATORS = /[,،]/u;

/** Persian and Arabic digits become Latin ones, so both spellings share a key. */
function toLatinDigits(value: string): string {
  let result = "";

  for (const char of value) {
    const persian = PERSIAN_DIGITS.indexOf(char);
    if (persian !== -1) {
      result += LATIN_DIGITS.charAt(persian);
      continue;
    }

    const arabic = ARABIC_DIGITS.indexOf(char);
    result += arabic === -1 ? char : LATIN_DIGITS.charAt(arabic);
  }

  return result;
}

/** The display name: NFKC, trimmed, without a leading "#", with clean spaces and letters. */
export function normalizeTagName(value: string): string {
  const cleaned = value
    .normalize("NFKC")
    .replace(CONTROL_AND_BIDI, "")
    .replace(ARABIC_LETTERS, (letter) => (letter === "ي" ? "ی" : "ک"));

  const trimmed = cleaned.trim().replace(LEADING_HASH, "").trim();

  return trimmed.replace(SPACE_RUNS, " ");
}

/** True for a usable display name: one to forty characters with a letter or a digit. */
export function isValidTagName(name: string): boolean {
  return (
    name.length >= TAG_NAME_MIN_LENGTH &&
    name.length <= TAG_NAME_MAX_LENGTH &&
    HAS_LETTER_OR_DIGIT.test(name)
  );
}

/**
 * The stored key of a display name. Case is folded, digits are Latin, and runs of
 * spaces, half-spaces, "_" and "-" become one "-". Other symbols stay, so "C#",
 * "C++" and ".NET" keep their meaning.
 */
export function tagKey(name: string): string {
  return toLatinDigits(name.toLowerCase())
    .replace(TATWEEL_AND_DIACRITICS, "")
    .replace(KEY_SEPARATORS, "-")
    .replace(/^-+|-+$/g, "");
}

/** Splits typed input on both commas and returns the valid display names. */
export function parseTagInput(value: string): string[] {
  return value.split(TAG_SEPARATORS).flatMap((part) => {
    const name = normalizeTagName(part);
    return isValidTagName(name) ? [name] : [];
  });
}

/** Keeps one name per key, in the submitted order; the first spelling wins. */
export function dedupeTagNames(
  names: readonly string[],
): { key: string; name: string }[] {
  const byKey = new Map<string, string>();

  for (const raw of names) {
    const name = normalizeTagName(raw);
    if (!isValidTagName(name)) continue;

    const key = tagKey(name);
    if (key === "" || byKey.has(key)) continue;

    byKey.set(key, name);
  }

  return Array.from(byKey, ([key, name]) => ({ key, name }));
}
