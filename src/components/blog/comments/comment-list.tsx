"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { deleteComment, loadMoreComments } from "@/src/app/(site)/blog/actions";
import { Button } from "@/src/components/common/Button";
import Avatar from "@/src/components/ui/avatar";
import Badge from "@/src/components/ui/badge";
import ConfirmDialog from "@/src/components/ui/confirm-dialog";
import { useToast } from "@/src/components/ui/toast";
import { RATE_LIMITED_MESSAGE } from "@/src/lib/constants/rate-limit.constants";
import type {
  CommentNodeDto,
  CommentReplyDto,
  CommentReplyTarget,
  DeleteCommentErrorCode,
  VisibleCommentDto,
  VisibleCommentReplyDto,
} from "@/src/lib/types/comment.types";
import CommentForm from "./comment-form";

const DELETED_PLACEHOLDER = "این کامنت حذف شده است";
const PENDING_LABEL = "در انتظار تأیید";
const EMPTY_MESSAGE = "هنوز دیدگاهی ثبت نشده است.";
const LOAD_MORE_LABEL = "نمایش دیدگاه‌های بیشتر";
const LOAD_ERROR_MESSAGE = "دریافت دیدگاه‌ها انجام نشد. دوباره تلاش کنید.";
const REPLY_LABEL = "پاسخ";
const REPLY_TO_PREFIX = "در پاسخ به @";
const DELETE_LABEL = "حذف";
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

// Fixed time zone and locale, so the server and the browser render the same text.
const commentDateFormatter = new Intl.DateTimeFormat("fa-IR", {
  dateStyle: "medium",
  timeZone: "Asia/Tehran",
});

function formatCommentDate(createdAt: string): string {
  const date = new Date(createdAt);

  return Number.isNaN(date.getTime()) ? "—" : commentDateFormatter.format(date);
}

type CommentListProps = {
  postId: number;
  initialComments: CommentNodeDto[];
  initialNextCursor: number | null;
  canReply: boolean;
};

type CommentCardProps = {
  comment: VisibleCommentDto | VisibleCommentReplyDto;
  replyTo: CommentReplyTarget | null;
  postId: number;
  canReply: boolean;
  onDelete: (commentId: number) => void;
  deleting: boolean;
};

function CommentCard({
  comment,
  replyTo,
  postId,
  canReply,
  onDelete,
  deleting,
}: CommentCardProps) {
  const [replying, setReplying] = useState(false);

  return (
    <div className="flex flex-col gap-3 rounded-card bg-surface p-5 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <Avatar
            name={comment.author.name}
            src={comment.author.image}
            size="sm"
          />
          <span className="text-body-md font-semibold text-foreground">
            {comment.author.name}
          </span>
          <time
            dateTime={comment.createdAt}
            className="text-label text-subtle-foreground"
          >
            {formatCommentDate(comment.createdAt)}
          </time>
          {comment.isPending ? (
            <Badge variant="warning">{PENDING_LABEL}</Badge>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {canReply && !comment.isPending ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setReplying((open) => !open)}
            >
              {REPLY_LABEL}
            </Button>
          ) : null}
          {comment.canDelete ? (
            <Button
              variant="ghost"
              size="sm"
              className="text-danger hover:bg-danger-soft hover:text-danger"
              disabled={deleting}
              onClick={() => onDelete(comment.id)}
            >
              {DELETE_LABEL}
            </Button>
          ) : null}
        </div>
      </div>

      {replyTo !== null ? (
        <p className="text-label text-muted-foreground">
          {REPLY_TO_PREFIX}
          {replyTo.name}
        </p>
      ) : null}

      {/* Plain text on purpose: no Markdown, no HTML and no auto-linking. */}
      <p className="whitespace-pre-line text-body-md text-foreground">
        {comment.body}
      </p>

      {replying ? (
        <CommentForm
          postId={postId}
          parentId={comment.id}
          onSuccess={() => setReplying(false)}
        />
      ) : null}
    </div>
  );
}

function CommentReplyItem({
  reply,
  postId,
  canReply,
  onDelete,
  deleting,
}: {
  reply: CommentReplyDto;
  postId: number;
  canReply: boolean;
  onDelete: (commentId: number) => void;
  deleting: boolean;
}) {
  // The id and the scroll margin make a notification link land on the comment
  // itself, not under the sticky header.
  return (
    <li id={`comment-${reply.id}`} className="scroll-mt-24">
      {reply.placeholder ? (
        <p className="text-body-sm text-subtle-foreground">
          {DELETED_PLACEHOLDER}
        </p>
      ) : (
        <CommentCard
          comment={reply}
          replyTo={reply.replyTo}
          postId={postId}
          canReply={canReply}
          onDelete={onDelete}
          deleting={deleting}
        />
      )}
    </li>
  );
}

function CommentThread({
  comment,
  postId,
  canReply,
  onDelete,
  deleting,
}: {
  comment: CommentNodeDto;
  postId: number;
  canReply: boolean;
  onDelete: (commentId: number) => void;
  deleting: boolean;
}) {
  return (
    <li
      id={`comment-${comment.id}`}
      className="flex scroll-mt-24 flex-col gap-3"
    >
      {comment.placeholder ? (
        <p className="text-body-sm text-subtle-foreground">
          {DELETED_PLACEHOLDER}
        </p>
      ) : (
        <CommentCard
          comment={comment}
          replyTo={null}
          postId={postId}
          canReply={canReply}
          onDelete={onDelete}
          deleting={deleting}
        />
      )}

      {comment.replies.length > 0 ? (
        <ul className="flex list-none flex-col gap-3">
          {comment.replies.map((reply) => (
            <CommentReplyItem
              key={reply.id}
              reply={reply}
              postId={postId}
              canReply={canReply}
              onDelete={onDelete}
              deleting={deleting}
            />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

export default function CommentList({
  postId,
  initialComments,
  initialNextCursor,
  canReply,
}: CommentListProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [comments, setComments] = useState(initialComments);
  const [nextCursor, setNextCursor] = useState(initialNextCursor);
  // The server page this state was built from. router.refresh() re-renders the
  // section but keeps the state below, so a new page must replace it on render.
  const [serverPage, setServerPage] = useState(initialComments);
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);
  const [pending, startTransition] = useTransition();

  if (serverPage !== initialComments) {
    setServerPage(initialComments);
    setComments(initialComments);
    setNextCursor(initialNextCursor);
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

      // The placeholder rule lives on the server, so the section is re-read
      // instead of patched here: a deleted comment stays visible only while it
      // still has a visible reply. No page reload happens.
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-4">
      {comments.length === 0 ? (
        <p className="text-body-sm text-muted-foreground">{EMPTY_MESSAGE}</p>
      ) : (
        <ul className="flex list-none flex-col gap-4">
          {comments.map((comment) => (
            <CommentThread
              key={comment.id}
              comment={comment}
              postId={postId}
              canReply={canReply}
              onDelete={setDeleteTarget}
              deleting={pending}
            />
          ))}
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
