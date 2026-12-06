import { z } from "zod";

import {
  CLOUDINARY_UPLOAD_HOST,
  IMAGE_ALLOWED_MIME_TYPES,
  IMAGE_MAX_BYTES,
} from "@/src/lib/constants/image-upload.constants";
import type {
  ImageUploadResult,
  ImageUploadSignature,
} from "@/src/lib/types/image-upload.types";
import { isAllowedImageUrl } from "@/src/lib/utils/cloudinary.utils";

export const IMAGE_FILE_INVALID_MESSAGE =
  "فقط تصویر با فرمت jpg، png، webp، gif یا avif و حداکثر ۵ مگابایت مجاز است.";
export const IMAGE_UPLOAD_FAILED_MESSAGE =
  "آپلود تصویر انجام نشد. لطفاً دوباره تلاش کنید.";

const ALLOWED_MIME_TYPES: ReadonlySet<string> = new Set(IMAGE_ALLOWED_MIME_TYPES);

// Cloudinary is untrusted input too: the response must carry a string
// `secure_url` and that URL must still be one of ours.
const uploadResponseSchema = z.object({ secure_url: z.string() });

export function validateImageFile(file: File): boolean {
  return (
    ALLOWED_MIME_TYPES.has(file.type) &&
    file.size > 0 &&
    file.size <= IMAGE_MAX_BYTES
  );
}

// The file goes straight from the browser to Cloudinary, so the only thing we
// control here is what is sent and what is accepted back.
export async function uploadImageToCloudinary(
  file: File,
  signature: ImageUploadSignature,
): Promise<ImageUploadResult> {
  const invalidFile: ImageUploadResult = {
    ok: false,
    message: IMAGE_FILE_INVALID_MESSAGE,
  };
  const uploadFailed: ImageUploadResult = {
    ok: false,
    message: IMAGE_UPLOAD_FAILED_MESSAGE,
  };

  try {
    if (!validateImageFile(file)) {
      return invalidFile;
    }

    const expectedUploadUrl = `https://${CLOUDINARY_UPLOAD_HOST}/v1_1/${signature.cloudName}/image/upload`;
    if (signature.uploadUrl !== expectedUploadUrl) {
      return uploadFailed;
    }

    const body = new FormData();
    body.set("file", file);
    body.set("api_key", signature.apiKey);
    body.set("timestamp", String(signature.timestamp));
    body.set("signature", signature.signature);
    body.set("folder", signature.folder);
    body.set("allowed_formats", signature.allowedFormats);
    body.set("transformation", signature.transformation);

    const response = await fetch(signature.uploadUrl, { method: "POST", body });
    if (!response.ok) {
      return uploadFailed;
    }

    const parsed = uploadResponseSchema.safeParse(await response.json());
    if (!parsed.success) {
      return uploadFailed;
    }

    const { secure_url: secureUrl } = parsed.data;
    if (!isAllowedImageUrl(secureUrl, signature.cloudName)) {
      return uploadFailed;
    }

    return { ok: true, url: secureUrl };
  } catch {
    return uploadFailed;
  }
}
