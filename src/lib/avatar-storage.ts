import "server-only";

import { z } from "zod";

import { getCloudinaryConfig, signCloudinaryParams } from "@/src/lib/cloudinary";
import {
  AVATAR_ALLOWED_FORMATS,
  AVATAR_FOLDER,
  AVATAR_MAX_BYTES,
  AVATAR_TRANSFORMATION,
} from "@/src/lib/constants/avatar.constants";
import { CLOUDINARY_UPLOAD_HOST } from "@/src/lib/constants/image-upload.constants";
import type { AvatarUploadSignature } from "@/src/lib/types/profile-settings.types";
import {
  getCloudinaryCloudName,
  parseCloudinaryImageUrl,
} from "@/src/lib/utils/cloudinary.utils";

// This project has no Cloudinary SDK: the existing article uploads use the
// plain HTTPS API with Basic Auth, so the option names below are the REST
// parameters of the same API, not SDK keywords.
const ADMIN_API_HOST = "https://api.cloudinary.com";
// The Admin API and the destroy call only carry metadata: a short timeout keeps
// a server request from waiting on Cloudinary.
const REQUEST_TIMEOUT_MS = 10_000;

// The user id becomes part of the public id, so it must be a safe path segment.
const USER_ID_PATTERN = /^[A-Za-z0-9_-]+$/;
const ALLOWED_FORMATS: ReadonlySet<string> = new Set(AVATAR_ALLOWED_FORMATS);

// Cloudinary is untrusted input: every field is read through a schema and a
// missing property marks the asset as invalid, never as accepted.
const resourceSchema = z.object({
  public_id: z.string(),
  bytes: z.number(),
  format: z.string(),
  resource_type: z.string(),
  secure_url: z.string(),
});

const resourcesSchema = z.object({ resources: z.array(z.unknown()) });

export type AvatarAssetCheck =
  | { ok: true; url: string }
  | { ok: false; status: "invalid" | "unavailable" };

/** The fixed public id of one user's avatar: a new upload replaces the old one. */
export function avatarPublicId(userId: string): string {
  return `${AVATAR_FOLDER}/${userId}`;
}

/** True when the URL is an avatar we store: our cloud and our avatar folder. */
export function isAvatarUrl(src: string, cloudName?: string): boolean {
  const resolvedCloudName = cloudName ?? getCloudinaryCloudName();
  if (!resolvedCloudName) return false;

  const parts = parseCloudinaryImageUrl(src, resolvedCloudName);
  if (!parts) return false;

  return parts.publicPath.startsWith(`${AVATAR_FOLDER}/`);
}

/**
 * Signs one avatar upload. Every signed parameter is fixed here from the
 * session user id, so the browser cannot change the folder, the public id, the
 * format list, the crop or the overwrite behaviour. The secret stays here.
 */
export function signAvatarUpload(userId: string): AvatarUploadSignature | null {
  if (!USER_ID_PATTERN.test(userId)) return null;

  const config = getCloudinaryConfig();
  if (!config) return null;

  const timestamp = Math.floor(Date.now() / 1000);
  const publicId = avatarPublicId(userId);
  const allowedFormats = AVATAR_ALLOWED_FORMATS.join(",");

  const signature = signCloudinaryParams(
    {
      allowed_formats: allowedFormats,
      invalidate: "true",
      overwrite: "true",
      public_id: publicId,
      timestamp,
      transformation: AVATAR_TRANSFORMATION,
    },
    config.apiSecret,
  );

  return {
    uploadUrl: `https://${CLOUDINARY_UPLOAD_HOST}/v1_1/${config.cloudName}/image/upload`,
    cloudName: config.cloudName,
    apiKey: config.apiKey,
    timestamp,
    signature,
    publicId,
    overwrite: "true",
    invalidate: "true",
    allowedFormats,
    transformation: AVATAR_TRANSFORMATION,
  };
}

/**
 * Reads the real metadata of the uploaded avatar in one Admin API call.
 *
 * The public id is built from the session user id, so the browser cannot point
 * this check at another asset. A wrong format, a size over the limit, a foreign
 * resource type or a missing id is `invalid`. A transport or credential problem
 * is `unavailable`: the caller must not trust the upload then either.
 */
export async function verifyAvatarAsset(
  userId: string,
): Promise<AvatarAssetCheck> {
  const publicId = avatarPublicId(userId);
  if (!USER_ID_PATTERN.test(userId)) return { ok: false, status: "invalid" };

  const config = getCloudinaryConfig();
  if (!config) return { ok: false, status: "unavailable" };

  const url = new URL(
    `${ADMIN_API_HOST}/v1_1/${config.cloudName}/resources/image/upload`,
  );
  url.searchParams.append("public_ids[]", publicId);

  const credentials = Buffer.from(
    `${config.apiKey}:${config.apiSecret}`,
  ).toString("base64");

  try {
    const response = await fetch(url, {
      headers: {
        Authorization: `Basic ${credentials}`,
        Accept: "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!response.ok) {
      console.error(
        "[profile] avatar check failed",
        `the Admin API answered ${response.status}`,
      );
      return { ok: false, status: "unavailable" };
    }

    const parsed = resourcesSchema.safeParse(await response.json());
    if (!parsed.success) {
      console.error(
        "[profile] avatar check failed",
        "the Admin API returned an unexpected body",
      );
      return { ok: false, status: "unavailable" };
    }

    for (const item of parsed.data.resources) {
      const resource = resourceSchema.safeParse(item);
      if (!resource.success) continue;

      const {
        public_id: resourceId,
        bytes,
        format,
        resource_type: resourceType,
        secure_url: secureUrl,
      } = resource.data;

      if (resourceId !== publicId) continue;

      const accepted =
        resourceType === "image" &&
        ALLOWED_FORMATS.has(format.toLowerCase()) &&
        bytes > 0 &&
        bytes <= AVATAR_MAX_BYTES &&
        isAvatarUrl(secureUrl, config.cloudName);

      return accepted
        ? { ok: true, url: secureUrl }
        : { ok: false, status: "invalid" };
    }

    // An id the API did not return is not one of our assets.
    return { ok: false, status: "invalid" };
  } catch (error) {
    // Only the name and the message are logged: no secret, no signature.
    console.error(
      "[profile] avatar check failed",
      error instanceof Error ? error.message : "unknown",
    );
    return { ok: false, status: "unavailable" };
  }
}

/**
 * Destroys the user's avatar asset. A fixed public id means one call is enough.
 * Throws on failure, so the caller decides what a failed delete means.
 */
export async function deleteAvatar(userId: string): Promise<void> {
  if (!USER_ID_PATTERN.test(userId)) {
    throw new Error("the user id is not a safe public id segment");
  }

  const config = getCloudinaryConfig();
  if (!config) {
    throw new Error("the Cloudinary configuration is incomplete");
  }

  const url = new URL(
    `${ADMIN_API_HOST}/v1_1/${config.cloudName}/resources/image/upload`,
  );
  url.searchParams.append("public_ids[]", avatarPublicId(userId));
  url.searchParams.set("invalidate", "true");

  const credentials = Buffer.from(
    `${config.apiKey}:${config.apiSecret}`,
  ).toString("base64");

  try {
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
  } catch (error) {
    console.error(
      "[profile] avatar destroy failed",
      error instanceof Error ? error.message : "unknown",
    );
    throw error;
  }
}
