"use server";

import { getCloudinaryConfig, signCloudinaryParams } from "@/src/lib/cloudinary";
import {
  CATEGORY_IMAGE_UPLOAD_FOLDER,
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

type CloudinaryConfig = NonNullable<ReturnType<typeof getCloudinaryConfig>>;

// One signing path for every folder, so the policy stays the same everywhere.
function createSignedUpload(
  config: CloudinaryConfig,
  folder: string,
): ImageUploadSignatureResult {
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
}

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

    return createSignedUpload(config, `${IMAGE_UPLOAD_FOLDER_ROOT}/${userId}`);
  } catch {
    return { status: "error", message: GENERIC_ERROR };
  }
}

/** Signs an upload for the shared category cover folder; the folder is fixed, so no user id is added. */
export async function createCategoryImageUploadSignatureAction(): Promise<ImageUploadSignatureResult> {
  const session = await requirePermission({ category: ["manage"] });
  const userId = session.user.id;

  const activeUser = await requireActiveUser(userId);
  if (!activeUser.ok) {
    return { status: "error", message: BANNED_USER_MESSAGE };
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

    return createSignedUpload(config, CATEGORY_IMAGE_UPLOAD_FOLDER);
  } catch {
    return { status: "error", message: GENERIC_ERROR };
  }
}
