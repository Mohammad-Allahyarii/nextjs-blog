import "server-only";

import { getCloudinaryConfig } from "@/src/lib/cloudinary";
import { IMAGE_UPLOAD_FOLDER_ROOT } from "@/src/lib/constants/image-upload.constants";
import { isImagePathReferenced } from "@/src/lib/db/posts";
import { extractMarkdownImageUrls } from "@/src/lib/utils/post-images.utils";
import {
  getCloudinaryCloudName,
  parseCloudinaryImageUrl,
} from "@/src/lib/utils/cloudinary.utils";

// The delete endpoint accepts at most 100 ids per request.
const DELETE_BATCH_SIZE = 100;
const REQUEST_TIMEOUT_MS = 5000;
// Same host the Admin API check uses; kept local so this module owns nothing
// of the check's response parsing.
const ADMIN_API_HOST = "https://api.cloudinary.com";

export type PostImageSource = {
  coverImage: string | null;
  content: string;
};

/**
 * The public id of an image that lives in our upload folder, or null.
 *
 * Only a delivery URL of our own cloud is accepted, so a post can never make
 * the cleanup delete an asset of another account, another folder or a host
 * that merely looks like Cloudinary. A transformed URL is not a stored shape
 * (the renderer builds it on the fly), so it is refused as well.
 */
export function toAssetPublicId(
  src: string,
  cloudName: string,
): string | null {
  const parts = parseCloudinaryImageUrl(src, cloudName);
  if (!parts) return null;

  const folderPrefix = `${IMAGE_UPLOAD_FOLDER_ROOT}/`;
  if (!parts.publicPath.startsWith(folderPrefix)) return null;

  return parts.publicPath;
}

/** Every asset a post uses: its cover and the images in its Markdown body. */
export function collectPostImageAssetIds(
  post: PostImageSource,
  cloudName: string,
): Set<string> {
  const ids = new Set<string>();

  if (post.coverImage !== null) {
    const coverId = toAssetPublicId(post.coverImage, cloudName);
    if (coverId !== null) ids.add(coverId);
  }

  for (const url of extractMarkdownImageUrls(post.content)) {
    const id = toAssetPublicId(url, cloudName);
    if (id !== null) ids.add(id);
  }

  return ids;
}

/** Assets used before an edit but no longer used after it. */
export function subtractImageAssetIds(
  before: ReadonlySet<string>,
  after: ReadonlySet<string>,
): string[] {
  return [...before].filter((id) => !after.has(id)).sort();
}

async function deleteCloudinaryImageBatch(
  ids: readonly string[],
): Promise<void> {
  const config = getCloudinaryConfig();
  if (!config) {
    throw new Error("the Cloudinary configuration is incomplete");
  }

  const url = new URL(
    `${ADMIN_API_HOST}/v1_1/${config.cloudName}/resources/image/upload`,
  );
  for (const id of ids) url.searchParams.append("public_ids[]", id);
  url.searchParams.set("invalidate", "true");

  const credentials = Buffer.from(
    `${config.apiKey}:${config.apiSecret}`,
  ).toString("base64");

  const response = await fetch(url, {
    method: "DELETE",
    headers: {
      Authorization: `Basic ${credentials}`,
      Accept: "application/json",
    },
    cache: "no-store",
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(`the Admin API answered ${response.status}`);
  }
}

/**
 * Deletes the given assets, skipping any that another post still uses.
 *
 * Housekeeping must never fail the author's save, so every error is logged
 * and swallowed here. It is called only after the database write succeeded.
 */
export async function deleteUnusedPostImageAssets(
  publicIds: readonly string[],
): Promise<void> {
  if (publicIds.length === 0) return;

  try {
    const unused: string[] = [];
    for (const publicId of publicIds) {
      if (!(await isImagePathReferenced(publicId))) unused.push(publicId);
    }

    for (let start = 0; start < unused.length; start += DELETE_BATCH_SIZE) {
      await deleteCloudinaryImageBatch(
        unused.slice(start, start + DELETE_BATCH_SIZE),
      );
    }
  } catch (error) {
    // No secrets are logged: only the failure itself.
    console.error("[cloudinary] image cleanup failed", error);
  }
}

/** Deletes the images an edit stopped using, after the row was saved. */
export async function deleteReplacedPostImages(
  before: PostImageSource,
  after: PostImageSource,
): Promise<void> {
  const cloudName = getCloudinaryCloudName();
  if (!cloudName) return;

  await deleteUnusedPostImageAssets(
    subtractImageAssetIds(
      collectPostImageAssetIds(before, cloudName),
      collectPostImageAssetIds(after, cloudName),
    ),
  );
}

/** Deletes every image of a post that was just deleted. */
export async function deletePostImages(post: PostImageSource): Promise<void> {
  const cloudName = getCloudinaryCloudName();
  if (!cloudName) return;

  await deleteUnusedPostImageAssets([
    ...collectPostImageAssetIds(post, cloudName),
  ]);
}
