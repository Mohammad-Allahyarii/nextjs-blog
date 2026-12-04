import { describe, expect, it } from "vitest";

import {
  AUDIT_ACTIONS,
  AUDIT_TARGET_TYPES,
} from "@/src/lib/constants/audit.constants";
import {
  AUDIT_ACTION_LABELS,
  AUDIT_DESTRUCTIVE_ACTIONS,
  AUDIT_TARGET_TYPE_LABELS,
  isAuditAction,
  isAuditTargetType,
} from "@/src/lib/constants/audit-log.constants";

// Persian letters, the ZWNJ, spaces and the hyphen that joins two words.
const PERSIAN_LABEL = /^[\u0600-\u06FF\u200c\s-]+$/;
const MAX_LABEL_LENGTH = 32;

describe("AUDIT_ACTION_LABELS", () => {
  it("has exactly one label for every action", () => {
    expect(Object.keys(AUDIT_ACTION_LABELS).sort()).toEqual(
      [...AUDIT_ACTIONS].sort(),
    );
  });

  it("uses a short Persian label for every action", () => {
    for (const action of AUDIT_ACTIONS) {
      const label = AUDIT_ACTION_LABELS[action];

      expect(label, action).toMatch(PERSIAN_LABEL);
      expect(label.length, action).toBeLessThanOrEqual(MAX_LABEL_LENGTH);
    }
  });

  it("marks only bans, rejections, takedowns and deletions as destructive", () => {
    const destructive = AUDIT_ACTIONS.filter((action) =>
      /(:ban|:reject|:takedown|:delete)$/.test(action),
    );

    expect([...AUDIT_DESTRUCTIVE_ACTIONS].sort()).toEqual(
      [...destructive].sort(),
    );
  });
});

describe("AUDIT_TARGET_TYPE_LABELS", () => {
  it("has exactly one label for every target type", () => {
    expect(Object.keys(AUDIT_TARGET_TYPE_LABELS).sort()).toEqual(
      [...AUDIT_TARGET_TYPES].sort(),
    );
  });

  it("uses a short Persian label for every target type", () => {
    for (const targetType of AUDIT_TARGET_TYPES) {
      const label = AUDIT_TARGET_TYPE_LABELS[targetType];

      expect(label, targetType).toMatch(PERSIAN_LABEL);
      expect(label.length, targetType).toBeLessThanOrEqual(MAX_LABEL_LENGTH);
    }
  });
});

describe("isAuditAction", () => {
  it("accepts every known action and rejects anything else", () => {
    for (const action of AUDIT_ACTIONS) {
      expect(isAuditAction(action), action).toBe(true);
    }

    expect(isAuditAction("post:explode")).toBe(false);
    expect(isAuditAction("")).toBe(false);
  });
});

describe("isAuditTargetType", () => {
  it("accepts every known type and rejects anything else", () => {
    for (const targetType of AUDIT_TARGET_TYPES) {
      expect(isAuditTargetType(targetType), targetType).toBe(true);
    }

    expect(isAuditTargetType("SiteSetting")).toBe(false);
    expect(isAuditTargetType("")).toBe(false);
  });
});
