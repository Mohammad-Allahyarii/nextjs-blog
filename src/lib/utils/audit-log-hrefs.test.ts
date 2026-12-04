import { describe, expect, it } from "vitest";

import {
  auditLogSearchSchema,
  type AuditLogSearchParams,
} from "@/src/lib/validations/audit-log.schema";
import { buildAuditLogHref } from "@/src/lib/utils/audit-log-hrefs";

function createParams(
  overrides: Record<string, string> = {},
): AuditLogSearchParams {
  return auditLogSearchSchema.parse(overrides);
}

function searchOf(href: string): URLSearchParams {
  return new URLSearchParams(href.replace(/^\?/, ""));
}

const PARAMS = createParams({
  page: "3",
  actor: "user_1",
  action: "post:create",
  targetType: "tag",
  targetId: "7",
  from: "2026-01-01",
  to: "2026-01-02",
});

describe("buildAuditLogHref", () => {
  it("writes every filter for a page other than the first", () => {
    const search = searchOf(buildAuditLogHref(PARAMS, { page: 2 }));

    expect(search.get("page")).toBe("2");
    expect(search.get("actor")).toBe("user_1");
    expect(search.get("action")).toBe("post:create");
    expect(search.get("targetType")).toBe("tag");
    expect(search.get("targetId")).toBe("7");
    expect(search.get("from")).toBe("2026-01-01");
    expect(search.get("to")).toBe("2026-01-02");
  });

  it("resets the page when an actor is added and keeps the other filters", () => {
    const search = searchOf(buildAuditLogHref(PARAMS, { actor: "user_2" }));

    expect(search.get("page")).toBeNull();
    expect(search.get("actor")).toBe("user_2");
    expect(search.get("action")).toBe("post:create");
    expect(search.get("targetType")).toBe("tag");
    expect(search.get("targetId")).toBe("7");
    expect(search.get("from")).toBe("2026-01-01");
    expect(search.get("to")).toBe("2026-01-02");
  });

  it("removes the actor and keeps the other filters", () => {
    const search = searchOf(buildAuditLogHref(PARAMS, { actor: undefined }));

    expect(search.get("page")).toBeNull();
    expect(search.get("actor")).toBeNull();
    expect(search.get("action")).toBe("post:create");
    expect(search.get("targetType")).toBe("tag");
    expect(search.get("targetId")).toBe("7");
    expect(search.get("from")).toBe("2026-01-01");
    expect(search.get("to")).toBe("2026-01-02");
  });

  it("adds a target and resets the page", () => {
    const search = searchOf(
      buildAuditLogHref(PARAMS, { targetType: "post", targetId: "12" }),
    );

    expect(search.get("page")).toBeNull();
    expect(search.get("targetType")).toBe("post");
    expect(search.get("targetId")).toBe("12");
    expect(search.get("actor")).toBe("user_1");
    expect(search.get("action")).toBe("post:create");
    expect(search.get("from")).toBe("2026-01-01");
    expect(search.get("to")).toBe("2026-01-02");
  });

  it("removes the whole target filter and keeps the other filters", () => {
    const search = searchOf(
      buildAuditLogHref(PARAMS, { targetType: undefined, targetId: undefined }),
    );

    expect(search.get("page")).toBeNull();
    expect(search.get("targetType")).toBeNull();
    expect(search.get("targetId")).toBeNull();
    expect(search.get("actor")).toBe("user_1");
    expect(search.get("action")).toBe("post:create");
    expect(search.get("from")).toBe("2026-01-01");
    expect(search.get("to")).toBe("2026-01-02");
  });

  it("omits the page for the first page", () => {
    const search = searchOf(buildAuditLogHref(PARAMS, { page: 1 }));

    expect(search.get("page")).toBeNull();
    expect(search.get("actor")).toBe("user_1");
  });

  it("returns a query that keeps the current path when nothing is set", () => {
    expect(buildAuditLogHref(createParams())).toBe("?");
  });
});
