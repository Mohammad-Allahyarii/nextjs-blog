"use client";

import { useCallback, useRef, useState } from "react";

import { createImageUploadSignatureAction } from "@/src/app/dashboard/uploads/actions";
import type { ImageUploadResult } from "@/src/lib/types/image-upload.types";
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

/** Signs one upload, sends the file to Cloudinary and never throws. */
export function useImageUpload(): UseImageUploadResult {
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
      const signatureResult = await createImageUploadSignatureAction();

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
  }, []);

  return { upload, pending };
}
