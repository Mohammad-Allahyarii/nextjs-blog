import {
  CLOUDINARY_DELIVERY_HOST,
  IMAGE_ALLOWED_FORMATS,
  POST_COVER_TRANSFORMATIONS,
  POST_IMAGE_TRANSFORMATION,
  type PostCoverVariant,
} from "@/src/lib/constants/image-upload.constants";

const CLOUD_NAME_PATTERN = /^[A-Za-z0-9_-]+$/;

export type CloudinaryImageParts = {
  version: string;
  publicPath: string;
  extension: string;
};

// Read at call time: the value is only known once the environment is loaded,
// and this module is also bundled for the browser.
export function getCloudinaryCloudName(): string | undefined {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();

  if (!cloudName || !CLOUD_NAME_PATTERN.test(cloudName)) {
    return undefined;
  }

  return cloudName;
}

// One parser behind the boolean check, the URL builders and the server-side
// image check on save, so they can never disagree about which URLs are ours.
// Every rejected shape returns null.
export function parseCloudinaryImageUrl(
  src: string,
  cloudName: string,
): CloudinaryImageParts | null {
  if (!CLOUD_NAME_PATTERN.test(cloudName)) {
    return null;
  }

  let url: URL;

  try {
    url = new URL(src);
  } catch {
    return null;
  }

  if (url.protocol !== "https:") return null;
  if (url.hostname !== CLOUDINARY_DELIVERY_HOST) return null;
  if (url.port !== "" || url.username !== "" || url.password !== "") return null;
  if (url.search !== "" || url.hash !== "") return null;

  // The pathname is already normalized, so `..` segments cannot escape the
  // prefix. Only our own upload path with a version segment and an allowed
  // extension matches; the delivery type `fetch` and inline transformations do
  // not fit this shape.
  const pathPattern = new RegExp(
    `^/${cloudName}/image/upload/(v\\d+)/([A-Za-z0-9_/-]+)\\.(${IMAGE_ALLOWED_FORMATS.join("|")})$`,
  );
  const match = pathPattern.exec(url.pathname);

  if (!match) return null;

  const [, version, publicPath, extension] = match;

  if (!version || !publicPath || !extension) return null;

  return { version, publicPath, extension };
}

export function isAllowedImageUrl(src: string, cloudName: string): boolean {
  return parseCloudinaryImageUrl(src, cloudName) !== null;
}

/**
 * Checks the stored shape and the folder only, without knowing the cloud name.
 * The browser has no cloud name (the value is server-only), so a client-side
 * validation uses this; the server re-checks the cloud name before saving.
 */
export function isImageUrlInFolder(src: string, folder: string): boolean {
  let url: URL;

  try {
    url = new URL(src);
  } catch {
    return false;
  }

  if (url.protocol !== "https:") return false;
  if (url.hostname !== CLOUDINARY_DELIVERY_HOST) return false;
  if (url.port !== "" || url.username !== "" || url.password !== "") return false;
  if (url.search !== "" || url.hash !== "") return false;

  const escapedFolder = folder.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pathPattern = new RegExp(
    `^/[A-Za-z0-9_-]+/image/upload/v\\d+/${escapedFolder}/[A-Za-z0-9_/-]+\\.(${IMAGE_ALLOWED_FORMATS.join("|")})$`,
  );

  return pathPattern.test(url.pathname);
}

export function buildOptimizedImageUrl(
  src: string,
  cloudName: string,
): string | null {
  const parts = parseCloudinaryImageUrl(src, cloudName);

  if (!parts) return null;

  return `https://${CLOUDINARY_DELIVERY_HOST}/${cloudName}/image/upload/${POST_IMAGE_TRANSFORMATION}/${parts.version}/${parts.publicPath}.${parts.extension}`;
}

/** Delivery URL of a cover image in one of the fixed 16:9 variants. Returns null when the URL is not one of ours. */
export function buildCoverImageUrl(
  src: string,
  cloudName: string,
  variant: PostCoverVariant,
): string | null {
  const parts = parseCloudinaryImageUrl(src, cloudName);

  if (!parts) return null;

  return `https://${CLOUDINARY_DELIVERY_HOST}/${cloudName}/image/upload/${POST_COVER_TRANSFORMATIONS[variant]}/${parts.version}/${parts.publicPath}.${parts.extension}`;
}
