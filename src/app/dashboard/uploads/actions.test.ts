import { createHash } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  createCategoryImageUploadSignatureAction,
  createImageUploadSignatureAction,
} from "@/src/app/dashboard/uploads/actions";
import type { CloudinaryConfig } from "@/src/lib/cloudinary";
import { BANNED_USER_MESSAGE } from "@/src/lib/constants/ban.constants";
import { IMAGE_INCOMING_TRANSFORMATION } from "@/src/lib/constants/image-upload.constants";
import { RATE_LIMITED_MESSAGE } from "@/src/lib/constants/rate-limit.constants";

type RateLimitResult = { ok: boolean; retryAfterMs: number };

const {
  requirePermissionMock,
  requireActiveUserMock,
  checkRateLimitMock,
  getCloudinaryConfigMock,
} = vi.hoisted(() => ({
    requirePermissionMock: vi.fn<() => Promise<{ user: { id: string } }>>(),
    requireActiveUserMock:
      vi.fn<
        (userId: string) => Promise<{ ok: true } | { ok: false; error: "banned" }>
      >(),
    checkRateLimitMock: vi.fn<(input: unknown) => Promise<RateLimitResult>>(),
    getCloudinaryConfigMock: vi.fn<() => CloudinaryConfig | null>(),
  }));

vi.mock("@/src/lib/dal", () => ({
  requirePermission: requirePermissionMock,
  requireActiveUser: requireActiveUserMock,
}));

vi.mock("@/src/lib/rate-limit", () => ({
  checkRateLimit: checkRateLimitMock,
  userRateLimitKey: (action: string, userId: string) => `${action}:${userId}`,
}));

vi.mock("@/src/lib/cloudinary", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/src/lib/cloudinary")>();

  return { ...actual, getCloudinaryConfig: getCloudinaryConfigMock };
});

// The marker package throws outside the react-server condition, which the test
// environment does not use.
vi.mock("server-only", () => ({}));

const USER_ID = "user_1";
const API_SECRET = "server-only-secret-value";
const CONFIG: CloudinaryConfig = {
  cloudName: "demo",
  apiKey: "public-key",
  apiSecret: API_SECRET,
};
const NOW_MS = 1_700_000_000_000;
const TIMESTAMP = 1_700_000_000;

const GENERIC_ERROR =
  "آماده‌سازی آپلود انجام نشد. لطفاً دوباره تلاش کنید.";
const RATE_LIMITED_ERROR = RATE_LIMITED_MESSAGE;

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW_MS);
  vi.clearAllMocks();

  requirePermissionMock.mockResolvedValue({ user: { id: USER_ID } });
  requireActiveUserMock.mockResolvedValue({ ok: true });
  getCloudinaryConfigMock.mockReturnValue(CONFIG);
  checkRateLimitMock.mockResolvedValue({ ok: true, retryAfterMs: 0 });
});

afterEach(() => {
  vi.useRealTimers();
});

describe("createImageUploadSignatureAction", () => {
  it("stops at a denied permission", async () => {
    requirePermissionMock.mockRejectedValue(new Error("NEXT_REDIRECT"));

    await expect(createImageUploadSignatureAction()).rejects.toThrow(
      "NEXT_REDIRECT",
    );
    expect(requirePermissionMock).toHaveBeenCalledWith({ post: ["create"] });
    expect(getCloudinaryConfigMock).not.toHaveBeenCalled();
    expect(checkRateLimitMock).not.toHaveBeenCalled();
  });

  it("rejects a banned user before signing or limiting anything", async () => {
    requireActiveUserMock.mockResolvedValue({ ok: false, error: "banned" });

    await expect(createImageUploadSignatureAction()).resolves.toEqual({
      status: "error",
      message: BANNED_USER_MESSAGE,
    });
    expect(requireActiveUserMock).toHaveBeenCalledWith(USER_ID);
    expect(checkRateLimitMock).not.toHaveBeenCalled();
    expect(getCloudinaryConfigMock).not.toHaveBeenCalled();
  });

  it("returns the generic error when Cloudinary is not configured", async () => {
    getCloudinaryConfigMock.mockReturnValue(null);

    await expect(createImageUploadSignatureAction()).resolves.toEqual({
      status: "error",
      message: GENERIC_ERROR,
    });
    expect(checkRateLimitMock).not.toHaveBeenCalled();
  });

  it("returns the rate-limit error and signs nothing", async () => {
    checkRateLimitMock.mockResolvedValue({ ok: false, retryAfterMs: 120_000 });

    const result = await createImageUploadSignatureAction();

    expect(result).toEqual({
      status: "error",
      message: RATE_LIMITED_ERROR,
    });
    expect(result).not.toHaveProperty("signature");
  });

  it("applies the image upload policy to the current user", async () => {
    await createImageUploadSignatureAction();

    expect(checkRateLimitMock).toHaveBeenCalledWith(
      `upload:sign:${USER_ID}`,
      { limit: 30, windowMs: 60 * 60 * 1000 },
    );
  });

  it("returns a signature for the user folder without the secret", async () => {
    const result = await createImageUploadSignatureAction();

    expect(result.status).toBe("success");

    if (result.status !== "success") {
      throw new Error("expected a signature result");
    }

    const canonical = `allowed_formats=jpg,jpeg,png,webp,gif,avif&folder=blog/${USER_ID}&timestamp=${TIMESTAMP}&transformation=${IMAGE_INCOMING_TRANSFORMATION}`;
    const expectedSignature = createHash("sha1")
      .update(`${canonical}${API_SECRET}`)
      .digest("hex");

    expect(result.signature).toEqual({
      uploadUrl: "https://api.cloudinary.com/v1_1/demo/image/upload",
      cloudName: "demo",
      apiKey: "public-key",
      timestamp: TIMESTAMP,
      signature: expectedSignature,
      folder: `blog/${USER_ID}`,
      allowedFormats: "jpg,jpeg,png,webp,gif,avif",
      transformation: IMAGE_INCOMING_TRANSFORMATION,
    });
    expect(JSON.stringify(result)).not.toContain(API_SECRET);
  });

  it("returns the generic error for a user id that is unsafe in a folder", async () => {
    requirePermissionMock.mockResolvedValue({ user: { id: "user/1" } });

    await expect(createImageUploadSignatureAction()).resolves.toEqual({
      status: "error",
      message: GENERIC_ERROR,
    });
    expect(checkRateLimitMock).not.toHaveBeenCalled();
  });
});

describe("createCategoryImageUploadSignatureAction", () => {
  it("requires the category permission", async () => {
    requirePermissionMock.mockRejectedValue(new Error("NEXT_REDIRECT"));

    await expect(createCategoryImageUploadSignatureAction()).rejects.toThrow(
      "NEXT_REDIRECT",
    );
    expect(requirePermissionMock).toHaveBeenCalledWith({
      category: ["manage"],
    });
    expect(checkRateLimitMock).not.toHaveBeenCalled();
  });

  it("rejects a banned user before signing anything", async () => {
    requireActiveUserMock.mockResolvedValue({ ok: false, error: "banned" });

    await expect(createCategoryImageUploadSignatureAction()).resolves.toEqual({
      status: "error",
      message: BANNED_USER_MESSAGE,
    });
    expect(checkRateLimitMock).not.toHaveBeenCalled();
    expect(getCloudinaryConfigMock).not.toHaveBeenCalled();
  });

  it("signs the shared category folder", async () => {
    const result = await createCategoryImageUploadSignatureAction();

    expect(result.status).toBe("success");

    if (result.status !== "success") {
      throw new Error("expected a signature result");
    }

    const canonical = `allowed_formats=jpg,jpeg,png,webp,gif,avif&folder=blog/categories&timestamp=${TIMESTAMP}&transformation=${IMAGE_INCOMING_TRANSFORMATION}`;
    const expectedSignature = createHash("sha1")
      .update(`${canonical}${API_SECRET}`)
      .digest("hex");

    expect(result.signature.folder).toBe("blog/categories");
    expect(result.signature.signature).toBe(expectedSignature);
    expect(JSON.stringify(result)).not.toContain(API_SECRET);
  });
});
