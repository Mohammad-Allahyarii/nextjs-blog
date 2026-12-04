import { beforeEach, describe, expect, it, vi } from "vitest";

const { findUniqueMock } = vi.hoisted(() => ({
  findUniqueMock: vi.fn<(args: unknown) => Promise<unknown>>(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/src/lib/auth", () => ({ auth: { api: {} } }));
vi.mock("next/headers", () => ({ headers: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
vi.mock("@/src/lib/db", () => ({
  db: { user: { findUnique: findUniqueMock } },
}));

import { requireActiveUser } from "@/src/lib/dal";

const DAY_MS = 24 * 60 * 60 * 1000;

beforeEach(() => {
  vi.clearAllMocks();
});

describe("requireActiveUser", () => {
  it("lets a user without a ban write", async () => {
    findUniqueMock.mockResolvedValue({ banned: false, banExpires: null });

    await expect(requireActiveUser("user_1")).resolves.toEqual({ ok: true });
    expect(findUniqueMock).toHaveBeenCalledWith({
      where: { id: "user_1" },
      select: { banned: true, banExpires: true },
    });
  });

  it("rejects a permanent ban", async () => {
    findUniqueMock.mockResolvedValue({ banned: true, banExpires: null });

    await expect(requireActiveUser("user_1")).resolves.toEqual({
      ok: false,
      error: "banned",
    });
  });

  it("rejects a ban that has not expired yet", async () => {
    findUniqueMock.mockResolvedValue({
      banned: true,
      banExpires: new Date(Date.now() + DAY_MS),
    });

    await expect(requireActiveUser("user_1")).resolves.toEqual({
      ok: false,
      error: "banned",
    });
  });

  it("allows a temporary ban that has already expired", async () => {
    findUniqueMock.mockResolvedValue({
      banned: true,
      banExpires: new Date(Date.now() - DAY_MS),
    });

    await expect(requireActiveUser("user_1")).resolves.toEqual({ ok: true });
  });

  it("lets a missing row fall through to the permission check", async () => {
    findUniqueMock.mockResolvedValue(null);

    await expect(requireActiveUser("user_1")).resolves.toEqual({ ok: true });
  });
});
