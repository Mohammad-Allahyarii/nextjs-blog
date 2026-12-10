import { createHash } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  confirmAvatarUploadAction,
  getAvatarUploadSignatureAction,
} from "@/src/app/dashboard/settings/profile/actions";
import type { CloudinaryConfig } from "@/src/lib/cloudinary";
import {
  AVATAR_CONFIRM_INVALID_MESSAGE,
  AVATAR_SAVED_MESSAGE,
} from "@/src/lib/constants/avatar.constants";
import { RATE_LIMITED_MESSAGE } from "@/src/lib/constants/rate-limit.constants";

type RateLimitResult = { ok: boolean; retryAfterMs: number };

const { requireUserMock, checkRateLimitMock, getCloudinaryConfigMock, updateMock } =
  vi.hoisted(() => ({
    requireUserMock: vi.fn<() => Promise<{ id: string }>>(),
    checkRateLimitMock: vi.fn<(key: string) => Promise<RateLimitResult>>(),
    getCloudinaryConfigMock: vi.fn<() => CloudinaryConfig | null>(),
    updateMock: vi.fn<(input: unknown) => Promise<unknown>>(),
  }));

vi.mock("@/src/lib/dal", () => ({ requireUser: requireUserMock }));

vi.mock("@/src/lib/rate-limit", () => ({
  checkRateLimit: checkRateLimitMock,
  userRateLimitKey: (action: string, userId: string) => `${action}:${userId}`,
}));

vi.mock("@/src/lib/db", () => ({
  db: { user: { update: updateMock, findUnique: vi.fn() } },
}));

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

vi.mock("@/src/lib/cloudinary", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/src/lib/cloudinary")>();

  return { ...actual, getCloudinaryConfig: getCloudinaryConfigMock };
});

// The marker package throws outside the react-server condition.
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
const PUBLIC_ID = `avatars/${USER_ID}`;
const SECURE_URL = `https://res.cloudinary.com/demo/image/upload/v1700000123/${PUBLIC_ID}.png`;

const fetchMock = vi.fn<(input: unknown, init?: unknown) => Promise<Response>>();

function adminResponse(resources: unknown[]): Response {
  return new Response(JSON.stringify({ resources }), { status: 200 });
}

function deleteResponse(): Response {
  return new Response(JSON.stringify({ deleted: {} }), { status: 200 });
}

function resource(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    public_id: PUBLIC_ID,
    bytes: 1024,
    format: "png",
    resource_type: "image",
    secure_url: SECURE_URL,
    ...overrides,
  };
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW_MS);
  vi.clearAllMocks();
  vi.stubGlobal("fetch", fetchMock);

  requireUserMock.mockResolvedValue({ id: USER_ID });
  checkRateLimitMock.mockResolvedValue({ ok: true, retryAfterMs: 0 });
  getCloudinaryConfigMock.mockReturnValue(CONFIG);
  updateMock.mockResolvedValue({});
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("getAvatarUploadSignatureAction", () => {
  it("applies the avatar update policy to the current user", async () => {
    await getAvatarUploadSignatureAction();

    expect(checkRateLimitMock).toHaveBeenCalledWith(`avatar:update:${USER_ID}`, {
      limit: 1,
      windowMs: 5 * 1000,
    });
  });

  it("signs fixed parameters for the session user and leaks no secret", async () => {
    const result = await getAvatarUploadSignatureAction();

    expect(result.status).toBe("success");
    if (result.status !== "success") throw new Error("expected a signature");

    const canonical = `allowed_formats=jpg,png,webp&invalidate=true&overwrite=true&public_id=${PUBLIC_ID}&timestamp=${TIMESTAMP}&transformation=c_fill,g_face,w_512,h_512`;
    const expectedSignature = createHash("sha1")
      .update(`${canonical}${API_SECRET}`)
      .digest("hex");

    expect(result.signature).toEqual({
      uploadUrl: "https://api.cloudinary.com/v1_1/demo/image/upload",
      cloudName: "demo",
      apiKey: "public-key",
      timestamp: TIMESTAMP,
      signature: expectedSignature,
      publicId: PUBLIC_ID,
      overwrite: "true",
      invalidate: "true",
      allowedFormats: "jpg,png,webp",
      transformation: "c_fill,g_face,w_512,h_512",
    });
    expect(JSON.stringify(result)).not.toContain(API_SECRET);
  });

  it("returns the rate-limit error and signs nothing", async () => {
    checkRateLimitMock.mockResolvedValue({ ok: false, retryAfterMs: 4000 });

    await expect(getAvatarUploadSignatureAction()).resolves.toEqual({
      status: "error",
      message: RATE_LIMITED_MESSAGE,
    });
    expect(getCloudinaryConfigMock).not.toHaveBeenCalled();
  });

  it("ignores a user id that is not safe in a public id", async () => {
    requireUserMock.mockResolvedValue({ id: "user/1" });

    const result = await getAvatarUploadSignatureAction();

    expect(result).toEqual({
      status: "error",
      message: "آماده‌سازی بارگذاری انجام نشد. لطفاً دوباره تلاش کنید.",
    });
  });
});

describe("confirmAvatarUploadAction", () => {
  it("stores the verified URL and revalidates", async () => {
    fetchMock.mockResolvedValueOnce(adminResponse([resource()]));

    const result = await confirmAvatarUploadAction();

    expect(result).toEqual({
      status: "success",
      message: AVATAR_SAVED_MESSAGE,
      image: SECURE_URL,
    });
    expect(updateMock).toHaveBeenCalledWith({
      where: { id: USER_ID },
      data: { image: SECURE_URL },
    });
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain(
      `public_ids%5B%5D=avatars%2F${USER_ID}`,
    );
  });

  it("rejects a wrong format and deletes the asset", async () => {
    fetchMock
      .mockResolvedValueOnce(adminResponse([resource({ format: "gif" })]))
      .mockResolvedValueOnce(deleteResponse());

    const result = await confirmAvatarUploadAction();

    expect(result).toEqual({
      status: "error",
      message: AVATAR_CONFIRM_INVALID_MESSAGE,
    });
    expect(updateMock).not.toHaveBeenCalled();
    expect(fetchMock.mock.calls[1]?.[1]).toMatchObject({ method: "DELETE" });
  });

  it("rejects an asset over the size limit and deletes it", async () => {
    fetchMock
      .mockResolvedValueOnce(adminResponse([resource({ bytes: 2 * 1024 * 1024 + 1 })]))
      .mockResolvedValueOnce(deleteResponse());

    const result = await confirmAvatarUploadAction();

    expect(result.status).toBe("error");
    expect(updateMock).not.toHaveBeenCalled();
    expect(fetchMock.mock.calls[1]?.[1]).toMatchObject({ method: "DELETE" });
  });

  it("rejects a missing resource and deletes it", async () => {
    fetchMock
      .mockResolvedValueOnce(adminResponse([]))
      .mockResolvedValueOnce(deleteResponse());

    const result = await confirmAvatarUploadAction();

    expect(result).toEqual({
      status: "error",
      message: AVATAR_CONFIRM_INVALID_MESSAGE,
    });
    expect(updateMock).not.toHaveBeenCalled();
  });

  it("keeps the row untouched when the Admin API is unavailable", async () => {
    fetchMock.mockResolvedValueOnce(new Response("{}", { status: 500 }));

    const result = await confirmAvatarUploadAction();

    expect(result.status).toBe("error");
    expect(updateMock).not.toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
