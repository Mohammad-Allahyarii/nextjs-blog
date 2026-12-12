export type ImageUploadSignature = {
  uploadUrl: string;
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
  allowedFormats: string;
  // Incoming transformation; signed server-side, so the browser cannot change it.
  transformation: string;
};

export type ImageUploadSignatureResult =
  | { status: "success"; signature: ImageUploadSignature }
  | { status: "error"; message: string };

export type ImageUploadResult = { ok: true; url: string } | { ok: false; message: string };

/** A Server Action that signs one upload for a fixed folder. */
export type ImageUploadSignatureAction =
  () => Promise<ImageUploadSignatureResult>;
