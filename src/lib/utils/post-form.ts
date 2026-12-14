import type { ZodError } from "zod";

import type { PostFieldErrors, PostFieldName } from "@/src/lib/types/post.types";

const POST_FIELD_NAMES: readonly PostFieldName[] = [
  "title",
  "slug",
  "excerpt",
  "content",
  "coverImage",
  "categoryId",
  "tagNames",
];

/** Reads the post editor fields from a form. Values are untrusted and are validated later by Zod. */
export function formDataToPostInput(formData: FormData) {
  return {
    title: formData.get("title") ?? "",
    slug: formData.get("slug"),
    excerpt: formData.get("excerpt"),
    content: formData.get("content") ?? "",
    coverImage: formData.get("coverImage"),
    categoryId: formData.get("categoryId"),
    tagNames: formData.getAll("tagNames"),
    intent: formData.get("intent"),
  };
}

/** Keeps the first message of each known field. Issues of other fields (for example id) are ignored. */
export function mapPostFieldErrors(error: ZodError): PostFieldErrors {
  const fieldErrors: PostFieldErrors = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (
      typeof field === "string" &&
      (POST_FIELD_NAMES as readonly string[]).includes(field) &&
      !(field in fieldErrors)
    ) {
      fieldErrors[field as PostFieldName] = issue.message;
    }
  }
  return fieldErrors;
}
