/**
 * Snapshot of the text fields of a form, in iteration order. File inputs are
 * skipped because their contents are not comparable across snapshots.
 */
export function serializeFormSnapshot(formData: FormData): string {
  const entries: [string, string][] = [];

  for (const [key, value] of formData) {
    if (typeof value === "string") {
      entries.push([key, value]);
    }
  }

  return JSON.stringify(entries);
}
