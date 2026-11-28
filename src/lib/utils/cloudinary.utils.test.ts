import { afterEach, describe, expect, it, vi } from "vitest";

import { POST_IMAGE_TRANSFORMATION } from "@/src/lib/constants/image-upload.constants";
import {
  buildCoverImageUrl,
  buildOptimizedImageUrl,
  getCloudinaryCloudName,
  isAllowedImageUrl,
} from "@/src/lib/utils/cloudinary.utils";

const CLOUD_NAME = "demo";
const VERSION = "v1700000000";
const ALLOWED_URL = `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/${VERSION}/blog/user1/abc123.jpg`;
const OPTIMIZED_URL = `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/${POST_IMAGE_TRANSFORMATION}/${VERSION}/blog/user1/abc123.jpg`;
const COVER_CARD_URL = `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/q_auto,w_640,h_360,c_fill,g_auto/${VERSION}/blog/user1/abc123.jpg`;
const COVER_HERO_URL = `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/q_auto,w_1600,h_900,c_fill,g_auto/${VERSION}/blog/user1/abc123.jpg`;

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("getCloudinaryCloudName", () => {
  it("returns the configured cloud name", () => {
    vi.stubEnv("CLOUDINARY_CLOUD_NAME", CLOUD_NAME);

    expect(getCloudinaryCloudName()).toBe(CLOUD_NAME);
  });

  it("trims surrounding spaces", () => {
    vi.stubEnv("CLOUDINARY_CLOUD_NAME", "  demo  ");

    expect(getCloudinaryCloudName()).toBe("demo");
  });

  it("returns undefined when the variable is empty", () => {
    vi.stubEnv("CLOUDINARY_CLOUD_NAME", "");

    expect(getCloudinaryCloudName()).toBeUndefined();
  });

  it("returns undefined for a cloud name with unsafe characters", () => {
    for (const value of ["demo/other", "demo other", "demo.example", "  "]) {
      vi.stubEnv("CLOUDINARY_CLOUD_NAME", value);

      expect(getCloudinaryCloudName(), value).toBeUndefined();
    }
  });
});

describe("isAllowedImageUrl", () => {
  it("accepts an uploaded image of our own cloud", () => {
    expect(isAllowedImageUrl(ALLOWED_URL, CLOUD_NAME)).toBe(true);
  });

  it("accepts every allowed extension and nested folders", () => {
    for (const extension of ["jpg", "jpeg", "png", "webp", "gif", "avif"]) {
      const url = `https://res.cloudinary.com/demo/image/upload/v1/blog/user_1/a_b-c.${extension}`;

      expect(isAllowedImageUrl(url, CLOUD_NAME), extension).toBe(true);
    }
  });

  it("rejects every URL that is not our own upload path", () => {
    const rejected = [
      "http://res.cloudinary.com/demo/image/upload/v1700000000/a.jpg",
      "https://res.cloudinary.com/other/image/upload/v1700000000/a.jpg",
      "https://res.cloudinary.com.evil.example/demo/image/upload/v1700000000/a.jpg",
      "https://evil.example/demo/image/upload/v1700000000/a.jpg",
      "https://res.cloudinary.com/demo/image/fetch/https://evil.example/a.png",
      "https://res.cloudinary.com/demo/image/upload/w_9000,e_blur:2000/v1700000000/a.jpg",
      "https://res.cloudinary.com/demo/image/upload/v1/../../other/image/upload/v1/x.jpg",
      "https://user:pass@res.cloudinary.com/demo/image/upload/v1700000000/a.jpg",
      "https://res.cloudinary.com:8443/demo/image/upload/v1700000000/a.jpg",
      "https://res.cloudinary.com/demo/image/upload/v1700000000/a.jpg?x=1",
      "https://res.cloudinary.com/demo/image/upload/v1700000000/a.jpg#x",
      "https://res.cloudinary.com/demo/image/upload/v1700000000/a.svg",
      "https://res.cloudinary.com/demo/image/upload/a.jpg",
      "https://res.cloudinary.com/demo/image/upload/v1/a%2Fb.jpg",
      "https://res.cloudinary.com/demo/image/upload/v1/a.JPG",
      "https://res.cloudinary.com/demo/image/upload/v/a.jpg",
      "https://res.cloudinary.com/demo/image/upload/v1/a.jpg/extra",
      "/demo/image/upload/v1/a.jpg",
      "not a url",
    ];

    for (const url of rejected) {
      expect(isAllowedImageUrl(url, CLOUD_NAME), url).toBe(false);
    }
  });

  it("rejects an invalid cloud name before parsing the URL", () => {
    for (const cloudName of ["", "demo/evil", "demo.evil", "../demo"]) {
      expect(isAllowedImageUrl(ALLOWED_URL, cloudName), cloudName).toBe(false);
    }
  });
});

describe("buildOptimizedImageUrl", () => {
  it("adds the delivery transformation to an allowed URL", () => {
    expect(buildOptimizedImageUrl(ALLOWED_URL, CLOUD_NAME)).toBe(OPTIMIZED_URL);
  });

  it("returns null for a URL that is not ours", () => {
    expect(
      buildOptimizedImageUrl(
        "https://example.com/demo/image/upload/v1/a.jpg",
        CLOUD_NAME,
      ),
    ).toBeNull();
  });

  it("returns null for an invalid cloud name", () => {
    expect(buildOptimizedImageUrl(ALLOWED_URL, "demo/evil")).toBeNull();
  });
});

describe("buildCoverImageUrl", () => {
  it("builds the fixed card and hero delivery URLs", () => {
    expect(buildCoverImageUrl(ALLOWED_URL, CLOUD_NAME, "card")).toBe(
      COVER_CARD_URL,
    );
    expect(buildCoverImageUrl(ALLOWED_URL, CLOUD_NAME, "hero")).toBe(
      COVER_HERO_URL,
    );
  });

  it("returns null for a URL that is not our own upload path", () => {
    const rejected = [
      `https://res.cloudinary.com/other/image/upload/${VERSION}/blog/user1/abc123.jpg`,
      `https://res.cloudinary.com/${CLOUD_NAME}/image/fetch/https://evil.example/a.png`,
      `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/w_9000,e_blur:2000/${VERSION}/a.jpg`,
      `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/blog/user1/abc123.jpg`,
      `http://res.cloudinary.com/${CLOUD_NAME}/image/upload/${VERSION}/blog/user1/abc123.jpg`,
      `https://res.cloudinary.com:8443/${CLOUD_NAME}/image/upload/${VERSION}/blog/user1/abc123.jpg`,
      `https://user:pass@res.cloudinary.com/${CLOUD_NAME}/image/upload/${VERSION}/blog/user1/abc123.jpg`,
      `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/${VERSION}/blog/user1/abc123.jpg?x=1`,
      `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/${VERSION}/blog/user1/abc123.svg`,
      `https://res.cloudinary.com.evil.example/${CLOUD_NAME}/image/upload/${VERSION}/blog/user1/abc123.jpg`,
    ];

    for (const url of rejected) {
      expect(buildCoverImageUrl(url, CLOUD_NAME, "card"), url).toBeNull();
    }
  });

  it("returns null for another cloud name or an invalid one", () => {
    expect(buildCoverImageUrl(ALLOWED_URL, "other", "card")).toBeNull();
    expect(buildCoverImageUrl(ALLOWED_URL, "demo/evil", "card")).toBeNull();
  });
});
