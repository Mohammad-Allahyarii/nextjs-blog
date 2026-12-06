import {
  IMAGE_UPLOAD_FOLDER_ROOT,
} from "@/src/lib/constants/image-upload.constants";
import { POST_MAX_NEW_IMAGES } from "@/src/lib/constants/post.constants";
import { POST_MESSAGES } from "@/src/lib/constants/post-messages.constants";
import {
  checkCloudinaryImages,
  type CloudinaryImageStatus,
} from "@/src/lib/utils/cloudinary-admin";
import {
  getCloudinaryCloudName,
  parseCloudinaryImageUrl,
} from "@/src/lib/utils/cloudinary.utils";

// Markdown image syntax only: `![alt](url)` and `![alt](<url>)`. The content is
// Markdown, so no HTML `<img>` tag is expected.
const MARKDOWN_IMAGE_PATTERN = /!\[[^\]]*\]\(\s*(?:<([^>]+)>|([^\s)]+))/g;

/** Every image address written in the Markdown body, in order. */
export function extractMarkdownImageUrls(markdown: string): string[] {
  const urls: string[] = [];

  for (const match of markdown.matchAll(MARKDOWN_IMAGE_PATTERN)) {
    const url = (match[1] ?? match[2] ?? "").trim();
    if (url.length > 0) urls.push(url);
  }

  return urls;
}

/**
 * The public id of an image that lives in our upload folder, or null when the
 * URL is not one of ours. Shares its parser with the renderer.
 */
export function toProjectImagePath(
  src: string,
  cloudName: string,
): string | null {
  const parts = parseCloudinaryImageUrl(src, cloudName);
  if (!parts) return null;

  const folderPrefix = `${IMAGE_UPLOAD_FOLDER_ROOT}/`;
  if (!parts.publicPath.startsWith(folderPrefix)) return null;

  return parts.publicPath;
}

export type PostImageCheck =
  | { ok: true }
  | { ok: false; field: "coverImage" | "images"; message: string };

type PostImageInput = {
  coverImage: string | undefined;
  content: string;
  /** The saved post when updating; both are empty when creating. */
  previousCoverImage: string | null;
  previousContent: string;
};

/**
 * Checks the images a save adds: the cover and every body image that was not in
 * the previous version. An image that was already saved is trusted and costs no
 * request. Any rejection rejects the whole save, and an unreachable Admin API
 * fails closed.
 */
export async function checkPostImages(
  input: PostImageInput,
): Promise<PostImageCheck> {
  const previous = new Set<string>([
    ...(input.previousCoverImage ? [input.previousCoverImage] : []),
    ...extractMarkdownImageUrls(input.previousContent),
  ]);

  const candidates: { url: string; field: "coverImage" | "images" }[] = [
    ...(input.coverImage
      ? [{ url: input.coverImage, field: "coverImage" as const }]
      : []),
    ...extractMarkdownImageUrls(input.content).map((url) => ({
      url,
      field: "images" as const,
    })),
  ];

  // One entry per address: the same picture used twice is one new image.
  const newImages = new Map<string, "coverImage" | "images">();
  for (const { url, field } of candidates) {
    if (previous.has(url) || newImages.has(url)) continue;
    newImages.set(url, field);
  }

  if (newImages.size === 0) return { ok: true };

  if (newImages.size > POST_MAX_NEW_IMAGES) {
    return {
      ok: false,
      field: "images",
      message: POST_MESSAGES.tooManyImages,
    };
  }

  const cloudName = getCloudinaryCloudName();
  const paths = new Map<string, string>();

  for (const [url, field] of newImages) {
    const publicPath = cloudName ? toProjectImagePath(url, cloudName) : null;
    if (!publicPath) return rejection(field);

    paths.set(url, publicPath);
  }

  const statuses = await checkCloudinaryImages([...new Set(paths.values())]);

  for (const [url, field] of newImages) {
    const publicPath = paths.get(url);
    const status: CloudinaryImageStatus = publicPath
      ? (statuses.get(publicPath) ?? "invalid")
      : "invalid";

    if (status === "unavailable") {
      return {
        ok: false,
        field,
        message: POST_MESSAGES.imageCheckUnavailable,
      };
    }

    if (status !== "ok") return rejection(field);
  }

  return { ok: true };
}

function rejection(field: "coverImage" | "images"): PostImageCheck {
  return {
    ok: false,
    field,
    message:
      field === "coverImage"
        ? POST_MESSAGES.coverImageInvalid
        : POST_MESSAGES.imageInvalid,
  };
}
