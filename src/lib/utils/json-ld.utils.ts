/**
 * Serializes a JSON-LD value for a raw <script> block.
 *
 * The HTML parser ends a script at the first `</script>`, even inside a string,
 * so a title or author name could break out of the block. Escaping every `<`
 * leaves the JSON meaning unchanged and closes that hole.
 */
export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
