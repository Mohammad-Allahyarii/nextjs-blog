export type EditState = {
  value: string;
  selectionStart: number;
  selectionEnd: number;
};

type NormalizedSelection = {
  value: string;
  start: number;
  end: number;
};

/** Clamps both selection ends into the value and orders them as start <= end. */
function normalizeSelection(state: EditState): NormalizedSelection {
  const clamp = (index: number) => Math.min(Math.max(index, 0), state.value.length);
  const first = clamp(state.selectionStart);
  const second = clamp(state.selectionEnd);

  return {
    value: state.value,
    start: Math.min(first, second),
    end: Math.max(first, second),
  };
}

/** A line with only whitespace is left alone when a prefix is toggled. */
function isEmptyLine(line: string): boolean {
  return line.trim() === "";
}

export function wrapSelection(
  state: EditState,
  before: string,
  after: string,
  placeholder: string,
): EditState {
  const { value, start, end } = normalizeSelection(state);
  const selected = value.slice(start, end);

  if (selected !== "") {
    return {
      value: `${value.slice(0, start)}${before}${selected}${after}${value.slice(end)}`,
      selectionStart: start + before.length,
      selectionEnd: start + before.length + selected.length,
    };
  }

  return {
    value: `${value.slice(0, start)}${before}${placeholder}${after}${value.slice(end)}`,
    selectionStart: start + before.length,
    selectionEnd: start + before.length + placeholder.length,
  };
}

export function prefixSelectedLines(state: EditState, prefix: string): EditState {
  const { value, start, end } = normalizeSelection(state);

  const blockStart =
    start === 0 ? 0 : value.lastIndexOf("\n", start - 1) + 1;
  const nextLineBreak = value.indexOf("\n", end);
  const blockEnd = nextLineBreak === -1 ? value.length : nextLineBreak;
  const lines = value.slice(blockStart, blockEnd).split("\n");
  const contentLines = lines.filter((line) => !isEmptyLine(line));

  if (contentLines.length === 0) {
    return insertAtSelection(state, prefix);
  }

  // Only a block that is prefixed everywhere toggles off; a mixed block gets the
  // prefix on the lines that miss it, so a line is never prefixed twice.
  const allPrefixed = contentLines.every((line) => line.startsWith(prefix));

  const nextLines = lines.map((line) => {
    if (isEmptyLine(line)) return line;
    if (allPrefixed) return line.slice(prefix.length);
    return line.startsWith(prefix) ? line : `${prefix}${line}`;
  });

  const nextBlock = nextLines.join("\n");

  return {
    value: `${value.slice(0, blockStart)}${nextBlock}${value.slice(blockEnd)}`,
    selectionStart: blockStart,
    selectionEnd: blockStart + nextBlock.length,
  };
}

export function insertAtSelection(state: EditState, text: string): EditState {
  const { value, start, end } = normalizeSelection(state);
  const caret = start + text.length;

  return {
    value: `${value.slice(0, start)}${text}${value.slice(end)}`,
    selectionStart: caret,
    selectionEnd: caret,
  };
}
