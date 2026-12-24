type DragDataTransfer = { readonly types: ArrayLike<string> } | null | undefined;

/** True when a drag carries files, so text drags keep their native behaviour. */
export function isFileDrag(dataTransfer: DragDataTransfer): boolean {
  if (dataTransfer === null || dataTransfer === undefined) return false;

  const { types } = dataTransfer;
  for (let index = 0; index < types.length; index += 1) {
    if (types[index]?.toLowerCase() === "files") return true;
  }

  return false;
}
