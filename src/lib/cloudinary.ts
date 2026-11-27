import "server-only";

import { createHash } from "node:crypto";

import { getCloudinaryCloudName } from "@/src/lib/utils/cloudinary.utils";

export type CloudinaryConfig = {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
};

// Null means "not configured": the caller must refuse the request instead of
// signing with a partial configuration.
export function getCloudinaryConfig(): CloudinaryConfig | null {
  const cloudName = getCloudinaryCloudName();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (!cloudName || !apiKey || !apiSecret) {
    return null;
  }

  return { cloudName, apiKey, apiSecret };
}

/**
 * Signs the parameters that are sent with an upload: names sorted ascending,
 * `name=value` pairs joined with `&`, the API secret appended directly with no
 * separator, hashed with SHA-1 and returned as lowercase hex.
 */
export function signCloudinaryParams(
  params: Record<string, string | number>,
  apiSecret: string,
): string {
  const canonical = Object.entries(params)
    .sort(([leftName], [rightName]) =>
      leftName < rightName ? -1 : leftName > rightName ? 1 : 0,
    )
    .map(([name, value]) => `${name}=${value}`)
    .join("&");

  return createHash("sha1").update(`${canonical}${apiSecret}`).digest("hex");
}
