"use client";

import { AnimatePresence, useReducedMotion } from "motion/react";
import { useEffect, useState, useTransition } from "react";

import { deleteComment, loadMoreComments } from "@/src/app/(site)/blog/actions";
import { Button } from "@/src/components/common/Button";
import ConfirmDialog from "@/src/components/ui/confirm-dialog";
import { useToast } from "@/src/components/ui/toast";
import { RATE_LIMITED_MESSAGE } from "@/src/lib/constants/rate-limit.constants";
import type {
  CommentNodeDto,
  DeleteCommentErrorCode,
} from "@/src/lib/types/comment.types";
import {
  mergeCommentsPage,
  removeCommentThread,
  upsertCommentThread,
} from "@/src/lib/utils/comment-thread.utils";
import CommentForm from "./comment-form";
import CommentThread from "./comment-thread";

const EMPTY_MESSAGE = "هنوز دیدگاهی ثبت نشده است.";
const LOAD_MORE_LABEL = "نمایش دیدگاه‌های بیشتر";
const LOAD_ERROR_MESSAGE = "دریافت دیدگاه‌ها انجام نشد. دوباره تلاش کنید.";
const DELETE_CONFIRM_TITLE = "حذف دیدگاه";
const DELETE_CONFIRM_DESCRIPTION =
  "این دیدگاه حذف می‌شود و دیگر نمایش داده نمی‌شود. این کار برگشت‌پذیر نیست.";
const DELETE_CONFIRM_LABEL = "حذف دیدگاه";
const DELETE_SUCCESS_MESSAGE = "دیدگاه حذف شد.";

// One Persian message per error code the action can answer with.
const DELETE_ERROR_MESSAGES: Record<DeleteCommentErrorCode, string> = {
  banned: "حساب شما بن است و نمی‌توانید دیدگاه حذف کنید.",
  validation: "درخواست معتبر نیست. صفحه را دوباره باز کنید.",
  not_found: "این دیدگاه پیدا نشد. شاید پیش‌تر حذف شده است.",
  rate_limited: RATE_LIMITED_MESSAGE,
  generic: "حذف دیدگاه انجام نشد. لطفاً دوباره تلاش کنید.",
};

type CommentListProps = {
  postId: number;
  initialComments: CommentNodeDto[];
  initialNextCursor: number | null;
  canReply: boolean;
};

export default function CommentList({
  postId,
  initialComments,
  initialNextCursor,
  canReply,
}: CommentListProps) {
  const { toast } = useToast();
  const reduceMotion = useReducedMotion();
  const [comments, setComments] = useState(initialComments);
  const [nextCursor, setNextCursor] = useState(initialNextCursor);
  // The server page this state was built from. A revalidation can send a new
  // first page while the state below keeps the loaded pages.
  const [serverPage, setServerPage] = useState(initialComments);
  // The comment the viewer has just written: it is the only one that animates.
  const [newId, setNewId] = useState<number | null>(null);
  const [highlightId, setHighlightId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);
  const [pending, startTransition] = useTransition();

  if (serverPage !== initialComments) {
    setServerPage(initialComments);
    // Merging by id keeps every page the viewer loaded with "load more", and the
    // cursor stays untouched, so no page is fetched twice.
    setComments((current) => mergeCommentsPage(current, initialComments));
  }

  useEffect(() => {
    if (newId === null) return;

    const node = document.getElementById(`comment-${newId}`);
    if (node === null) return;

    // A comment that is already on screen must not move the page under the
    // reader, so it is only scrolled when it is out of view.
    const box = node.getBoundingClientRect();
    const inView = box.top >= 0 && box.bottom <= window.innerHeight;
    if (inView) return;

    node.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "nearest",
    });
  }, [newId, reduceMotion]);

  function handleCreated(commentId: number, thread: CommentNodeDto | null) {
    // The comment is already saved. Without a thread there is nothing to patch
    // here, and the next page load picks it up, so no second toast is shown.
    if (thread === null) return;

    setComments((current) => upsertCommentThread(current, thread));
    setNewId(commentId);
  }

  function handleEntered(id: number) {
    setNewId((current) => (current === id ? null : current));
    setHighlightId(id);
  }

  function handleHighlighted(id: number) {
    setHighlightId((current) => (current === id ? null : current));
  }

  function handleLoadMore() {
    if (pending || nextCursor === null) return;

    startTransition(async () => {
      const result = await loadMoreComments({ postId, cursor: nextCursor });

      if (!result.ok) {
        toast({
          title:
            result.error === "rate_limited"
              ? RATE_LIMITED_MESSAGE
              : LOAD_ERROR_MESSAGE,
          variant: "danger",
        });
        return;
      }

      setComments((current) => [...current, ...result.comments]);
      setNextCursor(result.nextCursor);
    });
  }

  function handleDelete() {
    if (deleteTarget === null || pending) return;

    const commentId = deleteTarget;

    startTransition(async () => {
      const result = await deleteComment({ commentId });

      if (!result.ok) {
        toast({ title: DELETE_ERROR_MESSAGES[result.error], variant: "danger" });
        setDeleteTarget(null);
        return;
      }

      toast({ title: DELETE_SUCCESS_MESSAGE, variant: "success" });
      setDeleteTarget(null);

      // The server applies the placeholder rule: a thread with nothing left to
      // show is removed, otherwise only that thread is replaced.
      setComments((current) =>
        result.thread === null
          ? removeCommentThread(current, result.rootId)
          : upsertCommentThread(current, result.thread),
      );
    });
  }

  return (
    <div className="flex flex-col gap-4">
      {canReply ? (
        <div className="rounded-card border border-border bg-surface p-card shadow-card">
          <CommentForm postId={postId} onCreated={handleCreated} />
        </div>
      ) : null}

      {comments.length === 0 ? (
        <p className="text-body-sm text-muted-foreground">{EMPTY_MESSAGE}</p>
      ) : (
        <ul className="flex list-none flex-col gap-4">
          <AnimatePresence initial={false}>
            {comments.map((thread) => (
              <CommentThread
                key={thread.id}
                thread={thread}
                postId={postId}
                canReply={canReply}
                deleting={pending}
                newId={newId}
                highlightId={highlightId}
                onDelete={setDeleteTarget}
                onCreated={handleCreated}
                onEntered={handleEntered}
                onHighlighted={handleHighlighted}
              />
            ))}
          </AnimatePresence>
        </ul>
      )}

      {nextCursor !== null ? (
        <div>
          <Button
            variant="outline"
            size="sm"
            loading={pending}
            onClick={handleLoadMore}
          >
            {LOAD_MORE_LABEL}
          </Button>
        </div>
      ) : null}

      <ConfirmDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={DELETE_CONFIRM_TITLE}
        description={DELETE_CONFIRM_DESCRIPTION}
        confirmLabel={DELETE_CONFIRM_LABEL}
        variant="danger"
        pending={pending}
      />
    </div>
  );
}
