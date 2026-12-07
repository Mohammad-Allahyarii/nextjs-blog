import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect, unstable_rethrow } from "next/navigation";
import { auth } from "./auth";
import { isUserEffectivelyBanned } from "./db/users";
import { ROLES, type PermissionInput, type Role } from "./permissions";

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: Role;
};

const KNOWN_ROLES = new Set<string>(ROLES);

// Unknown values (null, undefined, an unknown string) fall back to the least
// privileged role: a missing or unexpected column must never widen access.
const toRole = (value: unknown): Role =>
  typeof value === "string" && KNOWN_ROLES.has(value) ? (value as Role) : "user";

// Cached per request. Fails closed: any error means "no session".
export const getSession = cache(async () => {
  try {
    return await auth.api.getSession({ headers: await headers() });
  } catch (e) {
    // Rethrow Next.js internal signals (e.g. prerender bailout) instead of swallowing them.
    unstable_rethrow(e);
    console.error("getSession failed:", e instanceof Error ? e.message : "unknown");
    return null;
  }
});

export async function getRole(): Promise<Role | null> {
  const session = await getSession();
  return session ? toRole(session.user.role) : null;
}

// Answers "may the signed-in user do this?" through the admin plugin, which
// resolves the role stored on the user row. No session means no permission.
export async function hasPermission(
  permissions: PermissionInput,
): Promise<boolean> {
  const session = await getSession();
  if (!session) return false;

  try {
    const result = await auth.api.userHasPermission({
      headers: await headers(),
      body: { permissions },
    });

    return result.success === true;
  } catch (e) {
    console.error(
      "hasPermission failed:",
      e instanceof Error ? e.message : "unknown",
    );
    return false;
  }
}

// Guard for pages, layouts and server actions. Layouts do not re-run on client
// navigation, so every page behind a layout must call this as well.
export async function requirePermission(permissions: PermissionInput) {
  const session = await getSession();
  if (!session) redirect("/auth");
  if (!(await hasPermission(permissions))) redirect("/403");

  return session;
}

export type ActiveUserCheck =
  | { ok: true }
  | { ok: false; error: "banned" };

// Every server action calls this after its permission check and before it reads
// any input, so a banned account cannot write through a cached page or a direct
// action call. The ban rules themselves stay in db/users.ts.
export async function requireActiveUser(
  userId: string,
): Promise<ActiveUserCheck> {
  if (await isUserEffectivelyBanned(userId)) return { ok: false, error: "banned" };

  return { ok: true };
}

export async function requireUser() {
  const session = await getSession();
  if (!session) redirect("/auth");
  if (!session.user.firstName || !session.user.lastName) redirect("/onboarding");
  return session.user;
}

// True when the user has both first and last name. Same condition requireUser() uses.
export function hasCompleteName(user: {
  firstName?: string | null;
  lastName?: string | null;
}): boolean {
  return Boolean(user.firstName && user.lastName);
}

// Redirects to /auth when there is no session, otherwise returns the session.
export async function requireSession() {
  const session = await getSession();
  if (!session) redirect("/auth");
  return session;
}

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await getSession();
  if (!session) return null;

  const { id, name, email, image, role } = session.user;
  return { id, name, email, image: image ?? null, role: toRole(role) };
});
