"use server";

import { getCloudinaryConfig, signCloudinaryParams } from "@/src/lib/cloudinary";
import {
  CLOUDINARY_UPLOAD_HOST,
  IMAGE_ALLOWED_FORMATS,
  IMAGE_INCOMING_TRANSFORMATION,
  IMAGE_UPLOAD_FOLDER_ROOT,
} from "@/src/lib/constants/image-upload.constants";
import {
  RATE_LIMIT_ACTIONS,
  RATE_LIMITED_MESSAGE,
  RATE_LIMITS,
} from "@/src/lib/constants/rate-limit.constants";
import { BANNED_USER_MESSAGE } from "@/src/lib/constants/ban.constants";
import { requireActiveUser, requirePermission } from "@/src/lib/dal";
import { checkRateLimit, userRateLimitKey } from "@/src/lib/rate-limit";
import type { ImageUploadSignatureResult } from "@/src/lib/types/image-upload.types";

const GENERIC_ERROR =
  "آماده‌سازی آپلود انجام نشد. لطفاً دوباره تلاش کنید.";

// The user id becomes part of the upload folder, so it must be a safe path segment.
const USER_ID_PATTERN = /^[A-Za-z0-9_-]+$/;

export async function createImageUploadSignatureAction(): Promise<ImageUploadSignatureResult> {
  const session = await requirePermission({ post: ["create"] });
  const userId = session.user.id;

  const activeUser = await requireActiveUser(userId);
  if (!activeUser.ok) {
    return { status: "error", message: BANNED_USER_MESSAGE };
  }

  if (!USER_ID_PATTERN.test(userId)) {
    return { status: "error", message: GENERIC_ERROR };
  }

  try {
    const config = getCloudinaryConfig();
    if (!config) {
      return { status: "error", message: GENERIC_ERROR };
    }

    const rateLimit = await checkRateLimit(
      userRateLimitKey(RATE_LIMIT_ACTIONS.uploadSign, userId),
      RATE_LIMITS.uploadSign,
    );
    if (!rateLimit.ok) {
      return { status: "error", message: RATE_LIMITED_MESSAGE };
    }

    const folder = `${IMAGE_UPLOAD_FOLDER_ROOT}/${userId}`;
    const allowedFormats = IMAGE_ALLOWED_FORMATS.join(",");
    const timestamp = Math.floor(Date.now() / 1000);

    // folder, allowed_formats and the incoming transformation are signed, so
    // the browser cannot upload somewhere else, with another format or bigger.
    const signature = signCloudinaryParams(
      {
        allowed_formats: allowedFormats,
        folder,
        timestamp,
        transformation: IMAGE_INCOMING_TRANSFORMATION,
      },
      config.apiSecret,
    );

    return {
      status: "success",
      signature: {
        uploadUrl: `https://${CLOUDINARY_UPLOAD_HOST}/v1_1/${config.cloudName}/image/upload`,
        cloudName: config.cloudName,
        apiKey: config.apiKey,
        timestamp,
        signature,
        folder,
        allowedFormats,
        transformation: IMAGE_INCOMING_TRANSFORMATION,
      },
    };
  } catch {
    return { status: "error", message: GENERIC_ERROR };
  }
}
