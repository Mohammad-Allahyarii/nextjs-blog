// Security headers for every response. This module is imported by
// next.config.ts, which runs in Node before the app starts, so it must stay
// free of runtime dependencies and of anything that reads the request.

/** Flip to false only once the policy has been tested in a browser. */
export const CSP_REPORT_ONLY = false;

export const CSP_REPORT_ONLY_HEADER = "Content-Security-Policy-Report-Only";
export const CSP_ENFORCED_HEADER = "Content-Security-Policy";

const CLOUDINARY_IMAGE_ORIGIN = "https://res.cloudinary.com";
const CLOUDINARY_UPLOAD_ORIGIN = "https://api.cloudinary.com";
// Google serves a signed-in user's picture from lh3-lh6.googleusercontent.com,
// and the avatar in the dashboard renders whatever host the login stored.
const GOOGLE_AVATAR_ORIGIN = "https://*.googleusercontent.com";

/** One directive and its sources, in the order they are written. */
export type CspDirective = readonly [name: string, ...sources: string[]];

export type SecurityHeader = { key: string; value: string };

export type CspEnvironment = {
  /** Production adds what a plain http dev server must not send. */
  isProduction: boolean;
};

/** The policy as text: one directive per entry, in the given order. */
export function buildContentSecurityPolicy(
  directives: readonly CspDirective[],
): string {
  return directives
    .map(([name, ...sources]) => [name, ...sources].join(" "))
    .join("; ");
}

/**
 * The policy of the app. It is a second layer behind the sanitized Markdown,
 * so it starts in report-only mode: a missing host is logged, not blocked.
 */
export function getContentSecurityPolicy({
  isProduction,
}: CspEnvironment): string {
  // The dev server compiles and hot-reloads with eval, which a build never does.
  const scriptSources = ["'self'", "'unsafe-inline'"];
  if (!isProduction) scriptSources.push("'unsafe-eval'");

  const directives: CspDirective[] = [
    ["default-src", "'self'"],
    ["script-src", ...scriptSources],
    ["style-src", "'self'", "'unsafe-inline'"],
    [
      "img-src",
      "'self'",
      "data:",
      "blob:",
      CLOUDINARY_IMAGE_ORIGIN,
      GOOGLE_AVATAR_ORIGIN,
    ],
    ["font-src", "'self'", "data:"],
    ["connect-src", "'self'", CLOUDINARY_UPLOAD_ORIGIN],
    ["frame-src", "'none'"],
    ["frame-ancestors", "'none'"],
    ["object-src", "'none'"],
    ["base-uri", "'self'"],
    ["form-action", "'self'"],
  ];

  // Only production is served over https, so only there every request can be
  // upgraded before it leaves the browser.
  if (isProduction) directives.push(["upgrade-insecure-requests"]);

  return buildContentSecurityPolicy(directives);
}

/** The name the policy is sent with: report-only until it is enforced. */
export function getContentSecurityPolicyHeaderName(reportOnly: boolean): string {
  return reportOnly ? CSP_REPORT_ONLY_HEADER : CSP_ENFORCED_HEADER;
}

/** Every header for one source, in the order they are sent. */
export function buildSecurityHeaders(
  options: CspEnvironment & { reportOnly: boolean },
): SecurityHeader[] {
  const headers: SecurityHeader[] = [
    {
      key: getContentSecurityPolicyHeaderName(options.reportOnly),
      value: getContentSecurityPolicy(options),
    },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=(), payment=()",
    },
  ];

  // HSTS would pin the plain http dev server to https and lock the browser out.
  if (options.isProduction) {
    headers.push({
      key: "Strict-Transport-Security",
      value: "max-age=31536000; includeSubDomains",
    });
  }

  return headers;
}

/** The headers next.config.ts sends with every route. */
export const SECURITY_HEADERS: readonly SecurityHeader[] = buildSecurityHeaders({
  isProduction: process.env.NODE_ENV === "production",
  reportOnly: CSP_REPORT_ONLY,
});
