"use client";

import { useCallback, useRef, useState } from "react";

import { createImageUploadSignatureAction } from "@/src/app/dashboard/uploads/actions";
import type {
  ImageUploadResult,
  ImageUploadSignatureAction,
} from "@/src/lib/types/image-upload.types";
import {
  IMAGE_UPLOAD_FAILED_MESSAGE,
  uploadImageToCloudinary,
} from "@/src/lib/utils/cloudinary-upload";

type UseImageUploadResult = {
  upload: (file: File) => Promise<ImageUploadResult>;
  pending: boolean;
};

function uploadFailed(): ImageUploadResult {
  return { ok: false, message: IMAGE_UPLOAD_FAILED_MESSAGE };
}

/**
 * Signs one upload, sends the file to Cloudinary and never throws. The signing
 * action is a parameter so a form can upload to its own folder.
 */
export function useImageUpload(
  getSignature: ImageUploadSignatureAction = createImageUploadSignatureAction,
): UseImageUploadResult {
  const [pending, setPending] = useState(false);
  // The flag guards a second call before React has rendered the new state.
  const runningRef = useRef(false);

  const upload = useCallback(async (file: File): Promise<ImageUploadResult> => {
    if (runningRef.current) {
      return uploadFailed();
    }

    runningRef.current = true;
    setPending(true);

    try {
      const signatureResult = await getSignature();

      if (signatureResult.status !== "success") {
        return {
          ok: false,
          message: signatureResult.message || IMAGE_UPLOAD_FAILED_MESSAGE,
        };
      }

      return await uploadImageToCloudinary(file, signatureResult.signature);
    } catch {
      return uploadFailed();
    } finally {
      runningRef.current = false;
      setPending(false);
    }
  }, [getSignature]);

  return { upload, pending };
}
