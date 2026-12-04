import { describe, expect, it } from "vitest";

import { auditLogSearchSchema } from "@/src/lib/validations/audit-log.schema";

describe("auditLogSearchSchema", () => {
  it("keeps every valid filter", () => {
    const params = auditLogSearchSchema.parse({
      page: "3",
      actor: "user_1",
      action: "post:update",
      targetType: "post",
      targetId: "12",
      from: "2026-11-01",
      to: "2026-11-30",
    });

    expect(params).toEqual({
      page: 3,
      actor: "user_1",
      action: "post:update",
      targetType: "post",
      targetId: "12",
      from: "2026-11-01",
      to: "2026-11-30",
    });
  });

  it("drops an unknown action and an old target type", () => {
    const params = auditLogSearchSchema.parse({
      action: "post:unknown",
      targetType: "SiteSetting",
    });

    expect(params.action).toBeUndefined();
    expect(params.targetType).toBeUndefined();
  });

  it("drops a malformed or impossible day", () => {
    const params = auditLogSearchSchema.parse({
      from: "2026-02-31",
      to: "not-a-day",
    });

    expect(params.from).toBeUndefined();
    expect(params.to).toBeUndefined();
  });

  it("treats an empty filter as no filter", () => {
    const params = auditLogSearchSchema.parse({ actor: "", targetId: "" });

    expect(params.actor).toBeUndefined();
    expect(params.targetId).toBeUndefined();
  });

  it("drops an actor id that is too long", () => {
    const params = auditLogSearchSchema.parse({ actor: "a".repeat(65) });

    expect(params.actor).toBeUndefined();
  });

  it("takes the first value of a repeated filter", () => {
    const params = auditLogSearchSchema.parse({
      page: ["2", "5"],
      actor: ["user_1", "user_2"],
    });

    expect(params.page).toBe(2);
    expect(params.actor).toBe("user_1");
  });

  it("falls back to the first page for a bad page", () => {
    expect(auditLogSearchSchema.parse({ page: "-2" }).page).toBe(1);
    expect(auditLogSearchSchema.parse({ page: "0" }).page).toBe(1);
    expect(auditLogSearchSchema.parse({ page: "abc" }).page).toBe(1);
    expect(auditLogSearchSchema.parse({ page: "1.5" }).page).toBe(1);
    expect(auditLogSearchSchema.parse({}).page).toBe(1);
  });

  it("swaps from and to when they are reversed", () => {
    const params = auditLogSearchSchema.parse({
      from: "2026-11-30",
      to: "2026-11-01",
    });

    expect(params.from).toBe("2026-11-01");
    expect(params.to).toBe("2026-11-30");
  });

  it("keeps a single day when from and to are the same", () => {
    const params = auditLogSearchSchema.parse({
      from: "2026-11-30",
      to: "2026-11-30",
    });

    expect(params.from).toBe("2026-11-30");
    expect(params.to).toBe("2026-11-30");
  });
});
