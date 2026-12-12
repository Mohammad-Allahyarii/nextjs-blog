export const IMAGE_ALLOWED_FORMATS = ["jpg", "jpeg", "png", "webp", "gif", "avif"] as const;
export const IMAGE_ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
] as const;
export const IMAGE_MAX_BYTES = 5 * 1024 * 1024;
export const IMAGE_UPLOAD_FOLDER_ROOT = "blog";
export const CATEGORY_IMAGE_UPLOAD_FOLDER = "blog/categories";

// Incoming transformation signed with every upload, so the browser can neither
// drop it nor send a bigger image. Only downscales and keeps the aspect ratio.
export const IMAGE_INCOMING_TRANSFORMATION = "c_limit,w_2400,h_2400";

export const CLOUDINARY_DELIVERY_HOST = "res.cloudinary.com";
export const CLOUDINARY_UPLOAD_HOST = "api.cloudinary.com";

// Delivery transformation added by the renderer: only downscale, automatic quality.
export const POST_IMAGE_TRANSFORMATION = "q_auto,w_1600,c_limit";

// Delivery transformations for cover images. They are fixed here and never taken from user input.
// c_fill with g_auto crops to 16:9 around the most interesting area of the picture.
export const POST_COVER_TRANSFORMATIONS = {
  card: "q_auto,w_640,h_360,c_fill,g_auto",
  hero: "q_auto,w_1600,h_900,c_fill,g_auto",
} as const;

export type PostCoverVariant = keyof typeof POST_COVER_TRANSFORMATIONS;

export const CATEGORY_COVER_URL_MAX_LENGTH = 300;
