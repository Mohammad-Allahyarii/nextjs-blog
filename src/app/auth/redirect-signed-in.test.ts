import { beforeEach, describe, expect, it, vi } from "vitest";

import { redirectSignedInUser } from "@/src/app/auth/redirect-signed-in";

const { getSessionMock, redirectMock } = vi.hoisted(() => ({
  getSessionMock: vi.fn<() => Promise<unknown>>(),
  redirectMock: vi.fn<(url: string) => never>(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/src/lib/dal", () => ({ getSession: getSessionMock }));
vi.mock("next/navigation", () => ({ redirect: redirectMock }));

function session(onboardedAt: string | null) {
  return {
    user: { id: "user_1", onboardedAt },
  };
}

async function expectRedirect(promise: Promise<unknown>, url: string) {
  await expect(promise).rejects.toThrow(`REDIRECT:${url}`);
  expect(redirectMock).toHaveBeenCalledWith(url);
}

beforeEach(() => {
  vi.clearAllMocks();
  redirectMock.mockImplementation((url: string) => {
    throw new Error(`REDIRECT:${url}`);
  });
});

describe("redirectSignedInUser", () => {
  it("keeps the sign-in flow for a signed-out visitor", async () => {
    getSessionMock.mockResolvedValue(null);

    await expect(redirectSignedInUser("/dashboard")).resolves.toBeUndefined();

    expect(redirectMock).not.toHaveBeenCalled();
  });

  it("sends a signed-in, onboarded user back to a safe callback path", async () => {
    getSessionMock.mockResolvedValue(session("2026-12-01T00:00:00.000Z"));

    await expectRedirect(
      redirectSignedInUser("/blog/a-post?page=2"),
      "/blog/a-post?page=2",
    );
  });

  it("sends a signed-in, onboarded user home without a safe callback", async () => {
    getSessionMock.mockResolvedValue(session("2026-12-01T00:00:00.000Z"));

    await expectRedirect(redirectSignedInUser(undefined), "/");
  });

  it("refuses a callback back to the auth page to avoid a loop", async () => {
    getSessionMock.mockResolvedValue(session("2026-12-01T00:00:00.000Z"));

    for (const value of [
      "/auth",
      "/auth?callbackURL=%2Fdashboard",
      "/auth/step",
      "/blog/../auth",
      "//evil.example",
      "https://evil.example",
    ]) {
      redirectMock.mockClear();
      await expectRedirect(redirectSignedInUser(value), "/");
    }
  });

  it("sends a user without onboarding to onboarding with the safe return path", async () => {
    getSessionMock.mockResolvedValue(session(null));

    await expectRedirect(
      redirectSignedInUser("/blog/a-post"),
      "/onboarding?callbackURL=%2Fblog%2Fa-post",
    );
  });

  it("sends a user without onboarding to plain onboarding when the callback is missing or unsafe", async () => {
    getSessionMock.mockResolvedValue(session(null));

    for (const value of [undefined, "/auth", "//evil.example"]) {
      redirectMock.mockClear();
      await expectRedirect(redirectSignedInUser(value), "/onboarding");
    }
  });
});
