import { describe, expect, it } from "vitest";

import type {
  CommentNodeDto,
  VisibleCommentDto,
} from "@/src/lib/types/comment.types";
import {
  mergeCommentsPage,
  removeCommentThread,
  upsertCommentThread,
} from "@/src/lib/utils/comment-thread.utils";

const thread = (id: number, body = `body-${id}`): VisibleCommentDto => ({
  id,
  placeholder: false,
  body,
  createdAt: new Date(Date.UTC(2026, 0, 1, 0, 0, id)).toISOString(),
  isPending: false,
  author: { id: "user_1", name: "Ali", image: null },
  canDelete: true,
  replies: [],
});

const ids = (threads: readonly CommentNodeDto[]): number[] =>
  threads.map((item) => item.id);

describe("upsertCommentThread", () => {
  it("replaces a thread in place, so it does not jump", () => {
    const current = [thread(3), thread(2), thread(1)];

    const next = upsertCommentThread(current, thread(2, "edited"));

    expect(ids(next)).toEqual([3, 2, 1]);
    expect(next[1]).toMatchObject({ body: "edited" });
  });

  it("adds an unknown thread at the top", () => {
    const next = upsertCommentThread([thread(2), thread(1)], thread(3));

    expect(ids(next)).toEqual([3, 2, 1]);
  });

  it("leaves the input untouched", () => {
    const current = [thread(1)];

    upsertCommentThread(current, thread(1, "edited"));

    expect(current[0]).toMatchObject({ body: "body-1" });
  });
});

describe("removeCommentThread", () => {
  it("drops only the thread with that root id", () => {
    expect(ids(removeCommentThread([thread(3), thread(2)], 2))).toEqual([3]);
  });

  it("returns the same list when the id is unknown", () => {
    expect(ids(removeCommentThread([thread(1)], 9))).toEqual([1]);
  });
});

describe("mergeCommentsPage", () => {
  it("keeps the pages loaded with load more and adds the new roots", () => {
    const loaded = [thread(3), thread(2), thread(1)];
    const page = [thread(4), thread(3)];

    expect(ids(mergeCommentsPage(loaded, page))).toEqual([4, 3, 2, 1]);
  });

  it("updates a thread the page carries again", () => {
    const merged = mergeCommentsPage(
      [thread(2), thread(1)],
      [thread(2, "edited")],
    );

    expect(merged[0]).toMatchObject({ body: "edited" });
    expect(ids(merged)).toEqual([2, 1]);
  });

  it("never drops a thread the page does not carry", () => {
    expect(ids(mergeCommentsPage([thread(2), thread(1)], [thread(2)]))).toEqual([
      2, 1,
    ]);
  });
});
