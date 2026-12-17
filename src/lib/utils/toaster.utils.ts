export type ToasterMode = "public" | "dashboard" | "plain";

/**
 * Where the floating bottom bar can appear decides how far the toasts rise:
 * public pages show it below md, the dashboard below lg, and the auth and
 * onboarding pages have no bar at all.
 */
export function getToasterMode(pathname: string): ToasterMode {
  if (
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/")
  ) {
    return "dashboard";
  }

  if (
    pathname === "/auth" ||
    pathname.startsWith("/auth/") ||
    pathname === "/onboarding" ||
    pathname.startsWith("/onboarding/")
  ) {
    return "plain";
  }

  return "public";
}
