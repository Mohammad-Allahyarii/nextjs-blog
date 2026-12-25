import { describe, expect, it } from "vitest";

import { PostStatus } from "@/src/generated/prisma/enums";
import {
  getManualSaveAction,
  isAutosaveEligible,
} from "@/src/lib/utils/post-autosave.utils";
import {
  isPostFormDirty,
  type PostFormValues,
} from "@/src/lib/utils/post-form-values.utils";

describe("isAutosaveEligible", () => {
  it("allows a new post before it has a status", () => {
    expect(isAutosaveEligible({ mode: "create", status: null })).toBe(true);
    expect(isAutosaveEligible({ mode: "create", status: PostStatus.DRAFT })).toBe(
      true,
    );
  });

  it("allows an existing post only while it is DRAFT", () => {
    expect(isAutosaveEligible({ mode: "edit", status: PostStatus.DRAFT })).toBe(
      true,
    );
  });

  it.each([
    PostStatus.PENDING,
    PostStatus.REJECTED,
    PostStatus.PUBLISHED,
    PostStatus.ARCHIVED,
  ])("never allows an existing %s post", (status) => {
    expect(isAutosaveEligible({ mode: "edit", status })).toBe(false);
  });

  it("does not allow a non-DRAFT status on a create page", () => {
    expect(
      isAutosaveEligible({ mode: "create", status: PostStatus.PUBLISHED }),
    ).toBe(false);
  });
});

describe("getManualSaveAction", () => {
  it("updates once a post id exists so a second post is never created", () => {
    expect(getManualSaveAction("42")).toBe("update");
    expect(getManualSaveAction(null)).toBe("create");
  });
});

function values(overrides: Partial<PostFormValues> = {}): PostFormValues {
  return {
    title: "عنوان",
    slug: "",
    excerpt: "",
    content: "متن",
    categoryId: "",
    coverImage: "",
    tagNames: [],
    ...overrides,
  };
}

describe("autosave baseline", () => {
  it("keeps edits made during an in-flight save dirty against the sent snapshot", () => {
    const sent = values({ title: "عنوان", content: "متن" });
    const typedDuringRequest = values({
      title: "عنوان",
      content: "متن و ادامه‌ی تازه",
    });

    expect(isPostFormDirty(typedDuringRequest, sent)).toBe(true);
    expect(isPostFormDirty(sent, sent)).toBe(false);
  });

  it("keeps an unsaved slug and a pending tag dirty after autosave", () => {
    // The sent snapshot only has the stored slug and committed tags.
    const sent = values({ slug: "old-slug", tagNames: ["ری‌اکت"] });
    const typedSlug = values({ slug: "new-slug", tagNames: ["ری‌اکت"] });
    const pendingTag = values({
      slug: "old-slug",
      tagNames: ["ری‌اکت", "برچسب تازه"],
    });

    expect(isPostFormDirty(typedSlug, sent)).toBe(true);
    expect(isPostFormDirty(pendingTag, sent)).toBe(true);
  });

  it("stays clean when the live form equals the sent snapshot", () => {
    const sent = values({
      slug: "old-slug",
      tagNames: ["ری‌اکت"],
      categoryId: "3",
    });

    expect(isPostFormDirty(values({ ...sent }), sent)).toBe(false);
  });
});
