import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  CLOUDINARY_UPLOAD_HOST,
  IMAGE_ALLOWED_MIME_TYPES,
  IMAGE_INCOMING_TRANSFORMATION,
  IMAGE_MAX_BYTES,
} from "@/src/lib/constants/image-upload.constants";
import type { ImageUploadSignature } from "@/src/lib/types/image-upload.types";
import {
  IMAGE_FILE_INVALID_MESSAGE,
  IMAGE_UPLOAD_FAILED_MESSAGE,
  uploadImageToCloudinary,
  validateImageFile,
} from "@/src/lib/utils/cloudinary-upload";

const CLOUD_NAME = "demo";
const API_KEY = "public-key";
const SECRET_FRAGMENT = "secret-fragment";
const SECURE_URL = `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/v1700000000/blog/user1/abc123.jpg`;
const UPLOAD_URL = `https://${CLOUDINARY_UPLOAD_HOST}/v1_1/${CLOUD_NAME}/image/upload`;

const SIGNATURE: ImageUploadSignature = {
  uploadUrl: UPLOAD_URL,
  cloudName: CLOUD_NAME,
  apiKey: API_KEY,
  timestamp: 1700000000,
  signature: "a".repeat(40),
  folder: "blog/user1",
  allowedFormats: "jpg,jpeg,png,webp,gif,avif",
  transformation: IMAGE_INCOMING_TRANSFORMATION,
};

const INVALID_FILE = { ok: false, message: IMAGE_FILE_INVALID_MESSAGE };
const UPLOAD_FAILED = { ok: false, message: IMAGE_UPLOAD_FAILED_MESSAGE };

const fetchMock =
  vi.fn<(input: RequestInfo | URL, init?: RequestInit) => Promise<Response>>();

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status });
}

function imageFile(type: string, size = 16): File {
  return new File([new Uint8Array(size)], "photo.jpg", { type });
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("validateImageFile", () => {
  it("accepts every allowed MIME type", () => {
    for (const type of IMAGE_ALLOWED_MIME_TYPES) {
      expect(validateImageFile(imageFile(type)), type).toBe(true);
    }
  });

  it("accepts a file exactly at the size limit", () => {
    expect(validateImageFile(imageFile("image/png", IMAGE_MAX_BYTES))).toBe(
      true,
    );
  });

  it("rejects a different MIME type", () => {
    for (const type of ["image/svg+xml", "application/pdf", "text/plain"]) {
      expect(validateImageFile(imageFile(type)), type).toBe(false);
    }
  });

  it("rejects an empty file and a file over the limit", () => {
    expect(validateImageFile(imageFile("image/png", 0))).toBe(false);
    expect(validateImageFile(imageFile("image/png", IMAGE_MAX_BYTES + 1))).toBe(
      false,
    );
  });
});

describe("uploadImageToCloudinary", () => {
  it("returns the secure URL of an accepted upload", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ secure_url: SECURE_URL }));

    await expect(
      uploadImageToCloudinary(imageFile("image/jpeg"), SIGNATURE),
    ).resolves.toEqual({ ok: true, url: SECURE_URL });
  });

  it("returns the upload-failed result for a non-ok response", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ error: "rejected" }, 500));

    await expect(
      uploadImageToCloudinary(imageFile("image/png"), SIGNATURE),
    ).resolves.toEqual(UPLOAD_FAILED);
  });

  it("returns the upload-failed result when the network fails", async () => {
    fetchMock.mockRejectedValue(new TypeError("network down"));

    await expect(
      uploadImageToCloudinary(imageFile("image/png"), SIGNATURE),
    ).resolves.toEqual(UPLOAD_FAILED);
  });

  it("returns the upload-failed result for a secure URL from another cloud", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({
        secure_url:
          "https://res.cloudinary.com/other/image/upload/v1/blog/a.jpg",
      }),
    );

    await expect(
      uploadImageToCloudinary(imageFile("image/png"), SIGNATURE),
    ).resolves.toEqual(UPLOAD_FAILED);
  });

  it("returns the upload-failed result when the response has no secure_url", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ url: SECURE_URL }));

    await expect(
      uploadImageToCloudinary(imageFile("image/png"), SIGNATURE),
    ).resolves.toEqual(UPLOAD_FAILED);
  });

  it("rejects an invalid file without calling fetch", async () => {
    for (const file of [
      imageFile("image/svg+xml"),
      imageFile("image/png", 0),
      imageFile("image/png", IMAGE_MAX_BYTES + 1),
    ]) {
      await expect(uploadImageToCloudinary(file, SIGNATURE)).resolves.toEqual(
        INVALID_FILE,
      );
    }

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("refuses a tampered upload URL without calling fetch", async () => {
    const tampered: ImageUploadSignature = {
      ...SIGNATURE,
      uploadUrl: "https://evil.example/upload",
    };

    await expect(
      uploadImageToCloudinary(imageFile("image/png"), tampered),
    ).resolves.toEqual(UPLOAD_FAILED);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sends exactly the seven signed fields and never the secret", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ secure_url: SECURE_URL }));

    await uploadImageToCloudinary(imageFile("image/png"), SIGNATURE);

    const body = fetchMock.mock.calls[0]?.[1]?.body;

    if (!(body instanceof FormData)) {
      throw new Error("the upload did not send FormData");
    }

    expect([...body.keys()].sort()).toEqual([
      "allowed_formats",
      "api_key",
      "file",
      "folder",
      "signature",
      "timestamp",
      "transformation",
    ]);
    expect(body.get("timestamp")).toBe(String(SIGNATURE.timestamp));
    expect(body.get("folder")).toBe(SIGNATURE.folder);
    expect(body.get("allowed_formats")).toBe(SIGNATURE.allowedFormats);
    expect(body.get("transformation")).toBe(SIGNATURE.transformation);

    for (const [name, value] of body.entries()) {
      expect(name.includes(SECRET_FRAGMENT), name).toBe(false);

      if (typeof value === "string") {
        expect(value.includes(SECRET_FRAGMENT), value).toBe(false);
      }
    }
  });
});
