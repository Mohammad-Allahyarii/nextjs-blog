// Shared by the profile settings UI (browser) and the avatar storage helper
// (server), so this module must stay free of server-only imports.

/** Dedicated folder: avatar assets never share a path with article images. */
export const AVATAR_FOLDER = "avatars";

export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;

// SVG and GIF are missing on purpose: both can carry script or animation.
export const AVATAR_ALLOWED_FORMATS = ["jpg", "png", "webp"] as const;

export const AVATAR_ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

// Incoming transformation signed with every upload, so the browser cannot drop
// it: one small square, cropped around the face.
export const AVATAR_TRANSFORMATION = "c_fill,g_face,w_512,h_512";

export const AVATAR_SIZE_PX = 512;

// The upload goes from the browser to Cloudinary: no total time limit, only a
// stall guard that fires when no progress event arrives for this long.
export const AVATAR_UPLOAD_STALL_TIMEOUT_MS = 30_000;

export const AVATAR_INVALID_MESSAGE =
  "فقط تصویر jpg، png یا webp با حداکثر ۲ مگابایت مجاز است.";

export const AVATAR_UPLOAD_FAILED_MESSAGE =
  "بارگذاری تصویر انجام نشد. لطفاً دوباره تلاش کنید.";

export const AVATAR_UPLOAD_STALL_MESSAGE =
  "بارگذاری تصویر متوقف شد. اتصال اینترنت را بررسی کنید و دوباره تلاش کنید.";

export const AVATAR_SIGNATURE_FAILED_MESSAGE =
  "آماده‌سازی بارگذاری انجام نشد. لطفاً دوباره تلاش کنید.";

export const AVATAR_CONFIRM_INVALID_MESSAGE =
  "تصویر ذخیره نشد. لطفاً یک تصویر jpg، png یا webp با حداکثر ۲ مگابایت انتخاب کنید.";

export const AVATAR_CONFIRM_FAILED_MESSAGE =
  "بررسی تصویر انجام نشد. لطفاً دوباره تلاش کنید.";

export const AVATAR_SAVE_FAILED_MESSAGE =
  "ذخیره‌ی تصویر انجام نشد. لطفاً دوباره تلاش کنید.";

export const AVATAR_SAVED_MESSAGE = "تصویر پروفایل ذخیره شد.";

export const AVATAR_REMOVED_MESSAGE = "تصویر پروفایل حذف شد.";

export const AVATAR_REMOVE_FAILED_MESSAGE =
  "حذف تصویر انجام نشد. لطفاً دوباره تلاش کنید.";
