import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  requireSessionMock,
  requireActiveUserMock,
  updateManyMock,
  redirectMock,
} = vi.hoisted(() => ({
  requireSessionMock: vi.fn<() => Promise<{ user: Record<string, unknown> }>>(),
  requireActiveUserMock:
    vi.fn<(userId: string) => Promise<{ ok: true } | { ok: false; error: "banned" }>>(),
  updateManyMock: vi.fn<(args: unknown) => Promise<{ count: number }>>(),
  redirectMock: vi.fn<(path: string) => never>(),
}));

vi.mock("server-only", () => ({}));

vi.mock("next/headers", () => ({ headers: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect: redirectMock }));

vi.mock("@/src/lib/dal", () => ({
  requireSession: requireSessionMock,
  requireActiveUser: requireActiveUserMock,
}));

vi.mock("@/src/lib/db", () => ({
  db: { user: { updateMany: updateManyMock } },
}));

import { BANNED_USER_MESSAGE } from "@/src/lib/constants/ban.constants";
import { completeOnboardingAction } from "@/src/app/onboarding/actions";

function profileForm(
  firstName: string,
  lastName: string,
  callbackURL?: string,
): FormData {
  const formData = new FormData();
  formData.set("firstName", firstName);
  formData.set("lastName", lastName);
  if (callbackURL !== undefined) formData.set("callbackURL", callbackURL);

  return formData;
}

beforeEach(() => {
  vi.clearAllMocks();

  requireSessionMock.mockResolvedValue({
    user: { id: "user_1", onboardedAt: null },
  });
  requireActiveUserMock.mockResolvedValue({ ok: true });
  updateManyMock.mockResolvedValue({ count: 1 });
  redirectMock.mockImplementation((path: string) => {
    throw new Error(`redirect:${path}`);
  });
});

describe("completeOnboardingAction", () => {
  it("rejects a banned user before it writes the profile", async () => {
    requireActiveUserMock.mockResolvedValue({ ok: false, error: "banned" });

    const result = await completeOnboardingAction(
      {},
      profileForm("نام", "خانوادگی"),
    );

    expect(result).toEqual({ formError: BANNED_USER_MESSAGE });
    expect(requireActiveUserMock).toHaveBeenCalledWith("user_1");
    expect(updateManyMock).not.toHaveBeenCalled();
    expect(redirectMock).not.toHaveBeenCalled();
  });

  it("returns field errors for an empty name", async () => {
    const result = await completeOnboardingAction({}, profileForm("", "خانوادگی"));

    expect(result.fieldErrors?.firstName).toBeTruthy();
    expect(updateManyMock).not.toHaveBeenCalled();
  });

  it("writes the name and onboardedAt only when it is still null", async () => {
    const result = await completeOnboardingAction(
      {},
      profileForm("علی", "محمدی"),
    );

    expect(result).toEqual({ status: "success", firstName: "علی" });
    expect(updateManyMock).toHaveBeenCalledTimes(1);
    const args = updateManyMock.mock.calls[0]?.[0] as {
      where: Record<string, unknown>;
      data: Record<string, unknown>;
    };
    expect(args.where).toEqual({ id: "user_1", onboardedAt: null });
    expect(args.data).toMatchObject({
      firstName: "علی",
      lastName: "محمدی",
      name: "علی محمدی",
    });
    expect(args.data.onboardedAt).toBeInstanceOf(Date);
    expect(redirectMock).not.toHaveBeenCalled();
  });

  it("redirects to a safe callbackURL and skips the welcome step", async () => {
    await expect(
      completeOnboardingAction(
        {},
        profileForm("علی", "محمدی", "/blog/a-post?page=2"),
      ),
    ).rejects.toThrow("redirect:/blog/a-post?page=2");

    expect(updateManyMock).toHaveBeenCalledTimes(1);
  });

  it("ignores an unsafe callbackURL and returns the welcome result", async () => {
    for (const unsafe of [
      "https://evil.example",
      "//evil.example",
      "javascript:alert(1)",
      "/\\evil.example",
    ]) {
      const result = await completeOnboardingAction(
        {},
        profileForm("علی", "محمدی", unsafe),
      );

      expect(result).toEqual({ status: "success", firstName: "علی" });
      expect(redirectMock).not.toHaveBeenCalled();
    }
  });

  it("does not write again when the user is already onboarded", async () => {
    requireSessionMock.mockResolvedValue({
      user: { id: "user_1", onboardedAt: new Date() },
    });

    await expect(
      completeOnboardingAction({}, profileForm("علی", "محمدی")),
    ).rejects.toThrow("redirect:/dashboard");

    expect(updateManyMock).not.toHaveBeenCalled();
  });
});
