export type ImageUploadSignature = {
  uploadUrl: string;
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
  allowedFormats: string;
};

export type ImageUploadSignatureResult =
  | { status: "success"; signature: ImageUploadSignature }
  | { status: "error"; message: string };

export type ImageUploadResult = { ok: true; url: string } | { ok: false; message: string };
