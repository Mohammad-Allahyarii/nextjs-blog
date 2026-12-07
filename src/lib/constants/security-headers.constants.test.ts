import { describe, expect, it } from "vitest";

import {
  CSP_ENFORCED_HEADER,
  CSP_REPORT_ONLY,
  CSP_REPORT_ONLY_HEADER,
  SECURITY_HEADERS,
  buildContentSecurityPolicy,
  buildSecurityHeaders,
  getContentSecurityPolicy,
  getContentSecurityPolicyHeaderName,
  type SecurityHeader,
} from "@/src/lib/constants/security-headers.constants";

const PRODUCTION = { isProduction: true };
const DEVELOPMENT = { isProduction: false };

function headerValue(
  headers: readonly SecurityHeader[],
  key: string,
): string | undefined {
  return headers.find((header) => header.key === key)?.value;
}

describe("buildContentSecurityPolicy", () => {
  it("joins a directive and its sources with spaces, and directives with semicolons", () => {
    const policy = buildContentSecurityPolicy([
      ["default-src", "'self'"],
      ["frame-ancestors", "'none'"],
    ]);

    expect(policy).toBe("default-src 'self'; frame-ancestors 'none'");
  });

  it("writes a directive without sources on its own", () => {
    expect(
      buildContentSecurityPolicy([["upgrade-insecure-requests"]]),
    ).toBe("upgrade-insecure-requests");
  });
});

describe("getContentSecurityPolicy", () => {
  const policy = getContentSecurityPolicy(PRODUCTION);
  const developmentPolicy = getContentSecurityPolicy(DEVELOPMENT);

  it("locks every source down to ourselves and the two known hosts", () => {
    expect(policy).toContain("default-src 'self'");
    expect(policy).toContain("base-uri 'self'");
    expect(policy).toContain("form-action 'self'");
    expect(policy).toContain("frame-src 'none'");
    expect(policy).toContain("frame-ancestors 'none'");
    expect(policy).toContain("object-src 'none'");
    expect(policy).toContain("font-src 'self' data:");
  });

  it("allows the Cloudinary delivery, the upload API and Google avatars", () => {
    expect(policy).toContain("https://res.cloudinary.com");
    expect(policy).toContain("https://api.cloudinary.com");
    expect(policy).toContain("https://*.googleusercontent.com");
    expect(policy).toContain("connect-src 'self' https://api.cloudinary.com");
  });

  it("keeps eval out of production and allows it in development only", () => {
    expect(policy).not.toContain("'unsafe-eval'");
    expect(developmentPolicy).toContain("script-src 'self' 'unsafe-inline' 'unsafe-eval'");
  });

  it("upgrades insecure requests in production only", () => {
    expect(policy).toContain("upgrade-insecure-requests");
    expect(developmentPolicy).not.toContain("upgrade-insecure-requests");
  });
});

describe("getContentSecurityPolicyHeaderName", () => {
  it("reports while the policy is being tested", () => {
    expect(getContentSecurityPolicyHeaderName(true)).toBe(
      CSP_REPORT_ONLY_HEADER,
    );
  });

  it("enforces the policy once the switch is flipped", () => {
    expect(getContentSecurityPolicyHeaderName(false)).toBe(CSP_ENFORCED_HEADER);
  });

  it("sends the header the switch asks for", () => {
    const headers = buildSecurityHeaders({
      isProduction: true,
      reportOnly: CSP_REPORT_ONLY,
    });
    const expectedName = CSP_REPORT_ONLY
      ? CSP_REPORT_ONLY_HEADER
      : CSP_ENFORCED_HEADER;

    expect(headers[0]?.key).toBe(expectedName);
  });
});

describe("buildSecurityHeaders", () => {
  const production = buildSecurityHeaders({
    isProduction: true,
    reportOnly: CSP_REPORT_ONLY,
  });
  const development = buildSecurityHeaders({
    isProduction: false,
    reportOnly: CSP_REPORT_ONLY,
  });

  it("sends the static headers in both environments", () => {
    for (const headers of [production, development]) {
      expect(headerValue(headers, "X-Content-Type-Options")).toBe("nosniff");
      expect(headerValue(headers, "X-Frame-Options")).toBe("DENY");
      expect(headerValue(headers, "Referrer-Policy")).toBe(
        "strict-origin-when-cross-origin",
      );
      expect(headerValue(headers, "Permissions-Policy")).toBe(
        "camera=(), microphone=(), geolocation=(), payment=()",
      );
    }
  });

  it("pins https in production only, and never for preload", () => {
    expect(headerValue(production, "Strict-Transport-Security")).toBe(
      "max-age=31536000; includeSubDomains",
    );
    expect(headerValue(development, "Strict-Transport-Security")).toBeUndefined();
    expect(headerValue(production, "Strict-Transport-Security")).not.toContain(
      "preload",
    );
  });

  it("sends the policy under one name only", () => {
    const policyNames = production
      .map((header) => header.key)
      .filter((name) => name.startsWith("Content-Security-Policy"));
    const expectedName = CSP_REPORT_ONLY
      ? CSP_REPORT_ONLY_HEADER
      : CSP_ENFORCED_HEADER;

    expect(policyNames).toEqual([expectedName]);
  });

  it("sends the headers the app ships with", () => {
    expect(SECURITY_HEADERS.length).toBeGreaterThan(0);
    expect(headerValue(SECURITY_HEADERS, "X-Content-Type-Options")).toBe(
      "nosniff",
    );
  });
});
