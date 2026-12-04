import { describe, expect, it } from "vitest";

import { ROLES, roles, statement, type Role } from "@/src/lib/permissions";

type AuthorizeRequest = Parameters<typeof roles.user.authorize>[0];

type Resource = keyof typeof statement;

// The expected answer for every role and every resource, written out on purpose:
// this table must not be derived from the roles it verifies.
const EXPECTED: Record<Role, Record<Resource, readonly string[]>> = {
  user: {
    user: [],
    session: [],
    adminPanel: [],
    post: ["create", "update-own", "delete-own"],
    comment: ["create"],
    category: [],
    tag: [],
    settings: [],
    auditLog: [],
  },
  moderator: {
    user: ["list", "get"],
    session: [],
    adminPanel: ["access"],
    post: ["create", "update-own", "delete-own", "review"],
    comment: ["create", "moderate"],
    category: [],
    tag: [],
    settings: [],
    auditLog: [],
  },
  editor: {
    user: [],
    session: [],
    adminPanel: ["access"],
    post: ["create", "update-own", "delete-own", "review"],
    comment: ["create", "moderate"],
    category: ["manage"],
    tag: ["manage"],
    settings: [],
    auditLog: [],
  },
  admin: {
    // `impersonate-admins` is part of the statement but not of adminAc.
    user: [
      "create",
      "list",
      "set-role",
      "ban",
      "impersonate",
      "delete",
      "set-password",
      "set-email",
      "get",
      "update",
    ],
    session: ["list", "revoke", "delete"],
    adminPanel: ["access"],
    post: [
      "create",
      "update-own",
      "delete-own",
      "publish",
      "review",
    ],
    comment: ["create", "moderate"],
    category: ["manage"],
    tag: ["manage"],
    settings: ["manage"],
    auditLog: ["read"],
  },
};

const can = (role: Role, resource: Resource, action: string): boolean =>
  roles[role].authorize({
    [resource]: [action],
  } as unknown as AuthorizeRequest).success;

const RESOURCES = Object.keys(statement) as Resource[];

describe("permission matrix", () => {
  for (const role of ROLES) {
    it(`grants exactly the table row of "${role}"`, () => {
      for (const resource of RESOURCES) {
        const expected = EXPECTED[role][resource];

        for (const action of statement[resource] as readonly string[]) {
          expect(
            can(role, resource, action),
            `${role} ${allowedText(expected, action)} ${resource}:${action}`,
          ).toBe(expected.includes(action));
        }
      }
    });
  }

  it("keeps the required rows pinned", () => {
    expect(can("editor", "post", "publish")).toBe(false);
    expect(can("moderator", "auditLog", "read")).toBe(false);
    expect(can("moderator", "user", "set-role")).toBe(false);
    expect(can("admin", "settings", "manage")).toBe(true);
  });
});

function allowedText(expected: readonly string[], action: string): string {
  return expected.includes(action) ? "cannot" : "can";
}

describe("removed permissions", () => {
  it("removes the cross-author post actions from the statement", () => {
    expect(statement.post).not.toContain("update-any");
    expect(statement.post).not.toContain("delete-any");
  });

  it("removes comment:delete from the statement", () => {
    expect(statement.comment).not.toContain("delete");
  });

  it("rejects every removed action at runtime for every role", () => {
    for (const role of ROLES) {
      // @ts-expect-error "update-any" was removed from the statement.
      expect(roles[role].authorize({ post: ["update-any"] }).success).toBe(false);
      // @ts-expect-error "delete-any" was removed from the statement.
      expect(roles[role].authorize({ post: ["delete-any"] }).success).toBe(false);
      // @ts-expect-error "delete" was removed from comment actions.
      expect(roles[role].authorize({ comment: ["delete"] }).success).toBe(false);
    }
  });
});
