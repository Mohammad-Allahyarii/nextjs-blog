// A callback may only point inside this site, so a value that a browser could
// read as another origin is refused. Long values are refused too: a page path
// never needs more than this.
const MAX_CALLBACK_LENGTH = 512;

// Exactly one leading slash, then no second slash (that would be a network
// path), no backslash (some browsers treat it as a slash) and no control
// character. A scheme such as `http:` or `javascript:` cannot match, because
// the value must start with a slash.
const SAFE_PATH_PATTERN = /^\/(?!\/)[^\u0000-\u001F\u007F\\]*$/;

/** A same-origin path from an untrusted value, or null when it is not safe. */
export function getSafeCallbackPath(value: unknown): string | null {
  if (typeof value !== "string") return null;
  if (value.length === 0 || value.length > MAX_CALLBACK_LENGTH) return null;

  return SAFE_PATH_PATTERN.test(value) ? value : null;
}

/**
 * A safe callback path for the auth page. A path that resolves back to the
 * auth page (or a page under it) is refused, so sign-in cannot loop.
 */
export function getSafeAuthCallbackPath(value: unknown): string | null {
  const safePath = getSafeCallbackPath(value);
  if (safePath === null) return null;

  // The URL parser normalizes dot segments and encoded slashes the same way
  // the browser does, so the check sees the path the user would reach.
  const pathname = new URL(safePath, "http://localhost").pathname;
  if (pathname === "/auth" || pathname.startsWith("/auth/")) return null;

  return safePath;
}

/**
 * The login URL that brings the visitor back to `pathname`. Only the hash is
 * dropped, because the browser does not send it to the page that reads
 * `callbackURL`; everything else stays the same path.
 */
export function buildAuthLoginPath(pathname: string): string {
  const safePath = getSafeCallbackPath(pathname);
  if (safePath === null) return "/auth";

  return `/auth?callbackURL=${encodeURIComponent(safePath)}`;
}

/**
 * The onboarding URL for a new user. A safe return path travels with it, so
 * the onboarding action can send the user back there after the name step.
 */
export function buildOnboardingPath(callbackPath: string | null): string {
  const safePath = getSafeCallbackPath(callbackPath);
  if (safePath === null) return "/onboarding";

  return `/onboarding?callbackURL=${encodeURIComponent(safePath)}`;
}
