import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

vi.mock("@/src/lib/utils/cloudinary-admin", () => ({
  checkCloudinaryImages: vi.fn(),
}));

vi.mock("@/src/lib/db/posts", () => ({
  isImagePathReferenced: vi.fn(),
}));

import {
  collectPostImageAssetIds,
  subtractImageAssetIds,
  toAssetPublicId,
} from "@/src/lib/utils/cloudinary-cleanup.utils";

const CLOUD = "demo";
const UPLOAD_ID = "blog/user1/photo";

function url(path: string, extension = "jpg"): string {
  return `https://res.cloudinary.com/${CLOUD}/image/upload/${path}.${extension}`;
}

describe("toAssetPublicId", () => {
  it("reads the public id of our own upload", () => {
    expect(toAssetPublicId(url(`v1700000000/${UPLOAD_ID}`), CLOUD)).toBe(
      UPLOAD_ID,
    );
  });

  it("accepts every allowed file extension", () => {
    for (const extension of ["webp", "png", "avif"]) {
      expect(
        toAssetPublicId(url(`v1700000000/${UPLOAD_ID}`, extension), CLOUD),
      ).toBe(UPLOAD_ID);
    }
  });

  it("refuses an image in another cloud", () => {
    const other = url(`v1700000000/${UPLOAD_ID}`).replace(CLOUD, "another");
    expect(toAssetPublicId(other, CLOUD)).toBeNull();
  });

  it("refuses a host that only looks like Cloudinary", () => {
    expect(
      toAssetPublicId(
        `https://res.cloudinary.com.evil.test/${CLOUD}/image/upload/v1700000000/${UPLOAD_ID}.jpg`,
        CLOUD,
      ),
    ).toBeNull();
    expect(
      toAssetPublicId(
        `https://example.test/${CLOUD}/image/upload/v1700000000/${UPLOAD_ID}.jpg`,
        CLOUD,
      ),
    ).toBeNull();
  });

  it("refuses an image outside the app folder", () => {
    expect(
      toAssetPublicId(url("v1700000000/other/photo"), CLOUD),
    ).toBeNull();
  });

  it("refuses a transformed URL, which is never a stored shape", () => {
    expect(
      toAssetPublicId(
        `https://res.cloudinary.com/${CLOUD}/image/upload/q_auto,w_1600,c_limit/v1700000000/${UPLOAD_ID}.jpg`,
        CLOUD,
      ),
    ).toBeNull();
  });

  it("refuses an empty, relative or malformed value", () => {
    for (const value of ["", "   ", "/blog/user1/photo", "not a url", "https://"]) {
      expect(toAssetPublicId(value, CLOUD)).toBeNull();
    }
  });
});

describe("collectPostImageAssetIds", () => {
  it("collects the cover and every body image once", () => {
    const cover = url("v1700000000/blog/user1/cover");
    const body = url("v1700000000/blog/user1/body");
    const markdown = `![a](${body}) and again ![b](${body}) and ![c](<${cover}>)`;

    expect(
      [...collectPostImageAssetIds({ coverImage: cover, content: markdown }, CLOUD)],
    ).toEqual(["blog/user1/cover", "blog/user1/body"]);
  });

  it("skips a foreign image that a post references", () => {
    expect(
      collectPostImageAssetIds(
        {
          coverImage: null,
          content: `![x](https://example.test/x.jpg)`,
        },
        CLOUD,
      ).size,
    ).toBe(0);
  });
});

describe("subtractImageAssetIds", () => {
  it("keeps the assets the edit stopped using", () => {
    const before = new Set(["blog/user1/a", "blog/user1/b", "blog/user1/c"]);
    const after = new Set(["blog/user1/b"]);

    expect(subtractImageAssetIds(before, after)).toEqual([
      "blog/user1/a",
      "blog/user1/c",
    ]);
  });

  it("returns nothing when the edit keeps every asset", () => {
    const assets = new Set(["blog/user1/a", "blog/user1/b"]);

    expect(subtractImageAssetIds(assets, assets)).toEqual([]);
  });
});
