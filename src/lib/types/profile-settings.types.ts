import type { ProfileFieldName } from "@/src/lib/types/profile.types";

export type ProfileNameFormState = {
  status: "idle" | "success" | "unchanged" | "error";
  message?: string;
  fieldErrors?: Partial<Record<ProfileFieldName, string[]>>;
};

export type AvatarFormState = {
  status: "idle" | "success" | "error";
  message?: string;
  /** The stored URL, so the page can show the new image without a reload. */
  image?: string | null;
};

/**
 * Everything the browser needs to upload one avatar itself. The API secret is
 * never part of it: the signature already covers every fixed parameter.
 */
export type AvatarUploadSignature = {
  uploadUrl: string;
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  publicId: string;
  overwrite: "true";
  invalidate: "true";
  allowedFormats: string;
  transformation: string;
};

export type AvatarUploadSignatureResult =
  | { status: "success"; signature: AvatarUploadSignature }
  | { status: "error"; message: string };

export const initialProfileNameFormState: ProfileNameFormState = {
  status: "idle",
};

export const initialAvatarFormState: AvatarFormState = { status: "idle" };
