import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { checkCloudinaryImagesMock } = vi.hoisted(() => ({
  checkCloudinaryImagesMock:
    vi.fn<(paths: readonly string[]) => Promise<Map<string, string>>>(),
}));

vi.mock("server-only", () => ({}));

vi.mock("@/src/lib/utils/cloudinary-admin", () => ({
  checkCloudinaryImages: checkCloudinaryImagesMock,
}));

import { POST_MESSAGES } from "@/src/lib/constants/post-messages.constants";
import { POST_MAX_NEW_IMAGES } from "@/src/lib/constants/post.constants";
import {
  checkPostImages,
  extractMarkdownImageUrls,
  toProjectImagePath,
} from "@/src/lib/utils/post-images.utils";

const CLOUD = "demo";

function imageUrl(publicPath: string, extension = "jpg"): string {
  return `https://res.cloudinary.com/${CLOUD}/image/upload/v1700000000/${publicPath}.${extension}`;
}

const SAVED = imageUrl("blog/user1/saved");
const ADDED = imageUrl("blog/user1/added");

function input(overrides: Partial<Parameters<typeof checkPostImages>[0]>) {
  return {
    coverImage: undefined,
    content: "",
    previousCoverImage: null,
    previousContent: "",
    ...overrides,
  };
}

beforeEach(() => {
  vi.stubEnv("CLOUDINARY_CLOUD_NAME", CLOUD);

  checkCloudinaryImagesMock.mockReset();
  checkCloudinaryImagesMock.mockResolvedValue(new Map());
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("extractMarkdownImageUrls", () => {
  it("reads plain and angle-bracket image sources in order", () => {
    const markdown = `jpg ![a](${ADDED}) then ![b](<${SAVED}>)`;
    expect(extractMarkdownImageUrls(markdown)).toEqual([ADDED, SAVED]);
  });

  it("ignores ordinary links and text", () => {
    expect(
      extractMarkdownImageUrls(`[link](${ADDED}) and no image here`),
    ).toEqual([]);
  });
});

describe("toProjectImagePath", () => {
  it("returns the public id of an image in the upload folder", () => {
    expect(toProjectImagePath(imageUrl("blog/user1/abc"), CLOUD)).toBe(
      "blog/user1/abc",
    );
  });

  it("rejects an image outside the upload folder", () => {
    expect(toProjectImagePath(imageUrl("photos/user1/abc"), CLOUD)).toBeNull();
  });

  it("rejects an image of another cloud", () => {
    expect(
      toProjectImagePath(
        "https://res.cloudinary.com/other/image/upload/v1/blog/user1/abc.jpg",
        CLOUD,
      ),
    ).toBeNull();
  });
});

describe("checkPostImages", () => {
  it("accepts a save without new images without asking Cloudinary", async () => {
    await expect(
      checkPostImages(
        input({ coverImage: SAVED, content: `![a](${SAVED})`, previousCoverImage: SAVED }),
      ),
    ).resolves.toEqual({ ok: true });

    expect(checkCloudinaryImagesMock).not.toHaveBeenCalled();
  });

  it("reads each new image once, even when the body repeats it", async () => {
    checkCloudinaryImagesMock.mockResolvedValue(
      new Map([["blog/user1/added", "ok"]]),
    );

    await expect(
      checkPostImages(input({ content: `![a](${ADDED}) ![b](${ADDED})` })),
    ).resolves.toEqual({ ok: true });

    expect(checkCloudinaryImagesMock).toHaveBeenCalledWith([
      "blog/user1/added",
    ]);
  });

  it("rejects more than the maximum of new images before asking Cloudinary", async () => {
    const content = Array.from(
      { length: POST_MAX_NEW_IMAGES + 1 },
      (_, index) => `![i](${imageUrl(`blog/user1/img${index}`)})`,
    ).join(" ");

    await expect(checkPostImages(input({ content }))).resolves.toEqual({
      ok: false,
      field: "images",
      message: POST_MESSAGES.tooManyImages,
    });

    expect(checkCloudinaryImagesMock).not.toHaveBeenCalled();
  });

  it("rejects a cover that is not one of our uploads", async () => {
    await expect(
      checkPostImages(input({ coverImage: "https://evil.example/a.jpg" })),
    ).resolves.toEqual({
      ok: false,
      field: "coverImage",
      message: POST_MESSAGES.coverImageInvalid,
    });

    expect(checkCloudinaryImagesMock).not.toHaveBeenCalled();
  });

  it("rejects a body image that is not in our upload folder", async () => {
    const content = `![x](${imageUrl("photos/user1/abc")})`;

    await expect(checkPostImages(input({ content }))).resolves.toEqual({
      ok: false,
      field: "images",
      message: POST_MESSAGES.imageInvalid,
    });

    expect(checkCloudinaryImagesMock).not.toHaveBeenCalled();
  });

  it("fails closed with its own message when Cloudinary is unavailable", async () => {
    checkCloudinaryImagesMock.mockResolvedValue(
      new Map([["blog/user1/added", "unavailable"]]),
    );

    await expect(
      checkPostImages(input({ coverImage: ADDED })),
    ).resolves.toEqual({
      ok: false,
      field: "coverImage",
      message: POST_MESSAGES.imageCheckUnavailable,
    });
  });

  it("rejects an image the Admin API does not accept", async () => {
    checkCloudinaryImagesMock.mockResolvedValue(
      new Map([["blog/user1/added", "invalid"]]),
    );

    await expect(
      checkPostImages(input({ content: `![a](${ADDED})` })),
    ).resolves.toEqual({
      ok: false,
      field: "images",
      message: POST_MESSAGES.imageInvalid,
    });
  });
});
