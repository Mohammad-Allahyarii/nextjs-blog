import { z } from "zod";

export const EDITOR_LINK_ERROR_MESSAGE = "آدرس پیوند معتبر نیست.";
export const EDITOR_LINK_MAX_LENGTH = 2000;

const ALLOWED_LINK_PROTOCOLS = new Set(["http:", "https:", "mailto:"]);

function isAllowedLinkUrl(value: string): boolean {
  try {
    return ALLOWED_LINK_PROTOCOLS.has(new URL(value).protocol);
  } catch {
    return false;
  }
}

/** Link target accepted by the editor: http, https or mailto, up to 2000 chars. */
export const editorLinkSchema = z
  .string()
  .trim()
  .min(1, EDITOR_LINK_ERROR_MESSAGE)
  .max(EDITOR_LINK_MAX_LENGTH, EDITOR_LINK_ERROR_MESSAGE)
  .refine(isAllowedLinkUrl, EDITOR_LINK_ERROR_MESSAGE);
