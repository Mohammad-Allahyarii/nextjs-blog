import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  requireSessionMock,
  requireActiveUserMock,
  hasCompleteNameMock,
  updateUserMock,
  redirectMock,
} = vi.hoisted(() => ({
  requireSessionMock: vi.fn<() => Promise<{ user: Record<string, unknown> }>>(),
  requireActiveUserMock:
    vi.fn<(userId: string) => Promise<{ ok: true } | { ok: false; error: "banned" }>>(),
  hasCompleteNameMock: vi.fn<(user: unknown) => boolean>(),
  updateUserMock: vi.fn<(input: unknown) => Promise<void>>(),
  redirectMock: vi.fn<(path: string) => never>(),
}));

vi.mock("server-only", () => ({}));

vi.mock("next/headers", () => ({ headers: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect: redirectMock }));

vi.mock("@/src/lib/auth", () => ({
  auth: { api: { updateUser: updateUserMock } },
}));

vi.mock("@/src/lib/dal", () => ({
  requireSession: requireSessionMock,
  requireActiveUser: requireActiveUserMock,
  hasCompleteName: hasCompleteNameMock,
}));

import { BANNED_USER_MESSAGE } from "@/src/lib/constants/ban.constants";
import { completeOnboardingAction } from "@/src/app/onboarding/actions";

function profileForm(firstName: string, lastName: string): FormData {
  const formData = new FormData();
  formData.set("firstName", firstName);
  formData.set("lastName", lastName);

  return formData;
}

beforeEach(() => {
  vi.clearAllMocks();

  requireSessionMock.mockResolvedValue({
    user: { id: "user_1", firstName: null, lastName: null },
  });
  requireActiveUserMock.mockResolvedValue({ ok: true });
  hasCompleteNameMock.mockReturnValue(false);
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
    expect(updateUserMock).not.toHaveBeenCalled();
    expect(redirectMock).not.toHaveBeenCalled();
  });
});
