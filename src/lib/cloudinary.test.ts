import { createHash } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  getCloudinaryConfig,
  signCloudinaryParams,
} from "@/src/lib/cloudinary";

// The marker package throws outside the react-server condition, which the test
// environment does not use.
vi.mock("server-only", () => ({}));

const CLOUD_NAME = "demo";
const API_KEY = "public-key";
const API_SECRET = "test-secret";

function sha1(value: string): string {
  return createHash("sha1").update(value).digest("hex");
}

function stubConfig(): void {
  vi.stubEnv("CLOUDINARY_CLOUD_NAME", CLOUD_NAME);
  vi.stubEnv("CLOUDINARY_API_KEY", API_KEY);
  vi.stubEnv("CLOUDINARY_API_SECRET", API_SECRET);
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("signCloudinaryParams", () => {
  const params = {
    allowed_formats: "jpg,png",
    folder: "blog/u1",
    timestamp: 1700000000,
  };
  const canonical =
    "allowed_formats=jpg,png&folder=blog/u1&timestamp=1700000000";

  it("sorts the names, joins them with & and appends the secret", () => {
    const signature = signCloudinaryParams(params, API_SECRET);

    expect(signature).toBe(sha1(`${canonical}${API_SECRET}`));
    expect(signature).toMatch(/^[0-9a-f]{40}$/);
  });

  it("puts no separator between the parameters and the secret", () => {
    const signature = signCloudinaryParams(params, API_SECRET);

    expect(signature).not.toBe(sha1(`${canonical}&${API_SECRET}`));
  });

  it("ignores the order of the keys in the input object", () => {
    const reordered = {
      timestamp: 1700000000,
      folder: "blog/u1",
      allowed_formats: "jpg,png",
    };

    expect(signCloudinaryParams(reordered, API_SECRET)).toBe(
      signCloudinaryParams(params, API_SECRET),
    );
  });
});

describe("getCloudinaryConfig", () => {
  it("returns the full config when every variable is set", () => {
    stubConfig();

    expect(getCloudinaryConfig()).toEqual({
      cloudName: CLOUD_NAME,
      apiKey: API_KEY,
      apiSecret: API_SECRET,
    });
  });

  it("returns null when any variable is empty", () => {
    for (const name of [
      "CLOUDINARY_CLOUD_NAME",
      "CLOUDINARY_API_KEY",
      "CLOUDINARY_API_SECRET",
    ] as const) {
      stubConfig();
      vi.stubEnv(name, "");

      expect(getCloudinaryConfig(), name).toBeNull();
    }
  });

  it("returns null when the cloud name is invalid", () => {
    stubConfig();
    vi.stubEnv("CLOUDINARY_CLOUD_NAME", "demo/evil");

    expect(getCloudinaryConfig()).toBeNull();
  });
});
