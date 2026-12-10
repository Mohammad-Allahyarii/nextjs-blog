import { AVATAR_UPLOAD_STALL_TIMEOUT_MS } from "@/src/lib/constants/avatar.constants";
import type { AvatarUploadSignature } from "@/src/lib/types/profile-settings.types";
import { isAllowedImageUrl } from "@/src/lib/utils/cloudinary.utils";

export type AvatarUploadProgress = { loaded: number; total: number };

export type AvatarUploadOutcome =
  | { ok: true; secureUrl: string }
  | { ok: false; reason: "canceled" | "stall" | "network" | "response" };

export type AvatarUploadHandle = {
  promise: Promise<AvatarUploadOutcome>;
  cancel: () => void;
};

// Cloudinary is untrusted input too: the reply must carry a string `secure_url`
// and that URL must still be one of our images.
function readSecureUrl(responseText: string, cloudName: string): string | null {
  try {
    const parsed: unknown = JSON.parse(responseText);
    if (typeof parsed !== "object" || parsed === null) return null;

    const { secure_url: secureUrl } = parsed as { secure_url?: unknown };
    if (typeof secureUrl !== "string") return null;

    return isAllowedImageUrl(secureUrl, cloudName) ? secureUrl : null;
  } catch {
    return null;
  }
}

/**
 * Sends the file straight from the browser to Cloudinary with XMLHttpRequest,
 * because only XHR reports upload progress. There is no total time limit: the
 * upload fails only when no progress arrives for 30 seconds or the network
 * gives up.
 */
export function uploadAvatarWithProgress(
  file: File,
  signature: AvatarUploadSignature,
  onProgress: (progress: AvatarUploadProgress) => void,
): AvatarUploadHandle {
  const xhr = new XMLHttpRequest();

  let settled = false;
  let canceled = false;
  let stalled = false;
  let stallTimer: ReturnType<typeof setTimeout> | undefined;

  function clearStallTimer(): void {
    if (stallTimer !== undefined) clearTimeout(stallTimer);
    stallTimer = undefined;
  }

  const promise = new Promise<AvatarUploadOutcome>((resolve) => {
    function finish(outcome: AvatarUploadOutcome): void {
      if (settled) return;
      settled = true;
      clearStallTimer();
      resolve(outcome);
    }

    // A slow link only delays the next progress event: every event re-arms the
    // timer, so a genuinely moving upload is never cut.
    function armStallTimer(): void {
      clearStallTimer();
      stallTimer = setTimeout(() => {
        stalled = true;
        xhr.abort();
      }, AVATAR_UPLOAD_STALL_TIMEOUT_MS);
    }

    xhr.open("POST", signature.uploadUrl, true);

    xhr.upload.onprogress = (event) => {
      armStallTimer();
      onProgress({
        loaded: event.loaded,
        total: event.lengthComputable ? event.total : file.size,
      });
    };

    // The bytes are all at Cloudinary now: only the reply is still missing, so
    // the stall guard stops here.
    xhr.upload.onload = () => {
      clearStallTimer();
    };

    xhr.onload = () => {
      if (xhr.status < 200 || xhr.status >= 300) {
        finish({ ok: false, reason: "response" });
        return;
      }

      const secureUrl = readSecureUrl(xhr.responseText, signature.cloudName);
      if (secureUrl === null) {
        finish({ ok: false, reason: "response" });
        return;
      }

      finish({ ok: true, secureUrl });
    };

    xhr.onerror = () => finish({ ok: false, reason: "network" });
    xhr.onabort = () =>
      finish({
        ok: false,
        reason: stalled ? "stall" : canceled ? "canceled" : "network",
      });

    const body = new FormData();
    body.set("file", file);
    body.set("api_key", signature.apiKey);
    body.set("timestamp", String(signature.timestamp));
    body.set("signature", signature.signature);
    body.set("public_id", signature.publicId);
    body.set("overwrite", signature.overwrite);
    body.set("invalidate", signature.invalidate);
    body.set("allowed_formats", signature.allowedFormats);
    body.set("transformation", signature.transformation);

    armStallTimer();
    xhr.send(body);
  });

  return {
    promise,
    cancel: () => {
      canceled = true;
      xhr.abort();
    },
  };
}
