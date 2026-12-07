import "server-only";

import { z } from "zod";

import { getCloudinaryConfig } from "@/src/lib/cloudinary";
import {
  IMAGE_ALLOWED_FORMATS,
  IMAGE_MAX_BYTES,
} from "@/src/lib/constants/image-upload.constants";

// The Admin API is plain HTTPS with Basic Auth, so no SDK is needed.
const ADMIN_API_HOST = "https://api.cloudinary.com";
const REQUEST_TIMEOUT_MS = 5000;
// The endpoint accepts up to 100 ids; a save never sends more than 20 anyway.
const MAX_PUBLIC_IDS = 20;

const ALLOWED_FORMATS: ReadonlySet<string> = new Set(IMAGE_ALLOWED_FORMATS);

// Cloudinary is untrusted input: every field is read through a schema and a
// missing property marks the asset as invalid, never as accepted.
const resourceSchema = z.object({
  public_id: z.string(),
  bytes: z.number(),
  format: z.string(),
  resource_type: z.string(),
});

const resourcesSchema = z.object({
  resources: z.array(z.unknown()),
});

export type CloudinaryImageStatus = "ok" | "invalid" | "unavailable";

/**
 * Reads the real metadata of the given uploads in one Admin API call.
 *
 * A missing id, a foreign resource type, a disallowed format or a size over the
 * limit is `invalid`. Any transport or credential problem is `unavailable`: the
 * caller must then reject the save instead of trusting the URL.
 */
export async function checkCloudinaryImages(
  publicPaths: readonly string[],
): Promise<Map<string, CloudinaryImageStatus>> {
  const statuses = new Map<string, CloudinaryImageStatus>();
  if (publicPaths.length === 0) return statuses;

  let invalid = false;
  for (const publicPath of publicPaths) {
    if (publicPath.length === 0 || publicPath.length > 300) invalid = true;
  }

  const config = getCloudinaryConfig();
  const ids = publicPaths.slice(0, MAX_PUBLIC_IDS);
  if (!config || invalid) {
    for (const publicPath of publicPaths) {
      statuses.set(publicPath, invalid ? "invalid" : "unavailable");
    }
    return statuses;
  }

  const url = new URL(
    `${ADMIN_API_HOST}/v1_1/${config.cloudName}/resources/image/upload`,
  );
  for (const publicPath of ids) url.searchParams.append("public_ids[]", publicPath);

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
      throw new Error(`the Admin API answered ${response.status}`);
    }

    const parsed = resourcesSchema.safeParse(await response.json());
    if (!parsed.success) {
      throw new Error("the Admin API returned an unexpected body");
    }

    for (const item of parsed.data.resources) {
      const resource = resourceSchema.safeParse(item);
      if (!resource.success) continue;

      const { public_id: publicId, bytes, format, resource_type: resourceType } =
        resource.data;

      const accepted =
        resourceType === "image" &&
        ALLOWED_FORMATS.has(format.toLowerCase()) &&
        bytes > 0 &&
        bytes <= IMAGE_MAX_BYTES;

      statuses.set(publicId, accepted ? "ok" : "invalid");
    }

    // An id the API did not return is not one of our assets.
    for (const publicPath of publicPaths) {
      if (!statuses.has(publicPath)) statuses.set(publicPath, "invalid");
    }

    return statuses;
  } catch (error) {
    console.error("[cloudinary] image check failed", error);

    for (const publicPath of publicPaths) statuses.set(publicPath, "unavailable");

    return statuses;
  }
}
