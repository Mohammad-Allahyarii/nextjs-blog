"use client";

import { useState, useTransition } from "react";

import { loadMoreComments } from "@/src/app/(site)/blog/actions";
import { Button } from "@/src/components/common/Button";
import Avatar from "@/src/components/ui/avatar";
import Badge from "@/src/components/ui/badge";
import { useToast } from "@/src/components/ui/toast";
import { RATE_LIMITED_MESSAGE } from "@/src/lib/constants/rate-limit.constants";
import type { CommentNodeDto } from "@/src/lib/types/comment.types";
import { cn } from "@/src/lib/utils/ui.utils";
import CommentForm from "./comment-form";

const DELETED_PLACEHOLDER = "این کامنت حذف شده است";
const PENDING_LABEL = "در انتظار تأیید";
const EMPTY_MESSAGE = "هنوز دیدگاهی ثبت نشده است.";
const LOAD_MORE_LABEL = "نمایش دیدگاه‌های بیشتر";
const LOAD_ERROR_MESSAGE = "دریافت دیدگاه‌ها انجام نشد. دوباره تلاش کنید.";
const REPLY_LABEL = "پاسخ";
const REPLY_TO_PREFIX = "در پاسخ به @";

// The server clamps the depth to COMMENT_MAX_DEPTH, so three steps are enough.
const INDENT_CLASSES: Record<number, string> = {
  0: "",
  1: "ps-4",
  2: "ps-8",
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

type CommentItemProps = {
  comment: CommentNodeDto;
  postId: number;
  canReply: boolean;
};

function CommentItem({ comment, postId, canReply }: CommentItemProps) {
  const [replying, setReplying] = useState(false);

  // The id and the scroll margin make a notification link land on the
  // comment itself, not under the sticky header.
  return (
    <li
      id={`comment-${comment.id}`}
      className={cn(
        "flex scroll-mt-24 flex-col gap-3",
        INDENT_CLASSES[comment.depth],
      )}
    >
      {comment.placeholder ? (
        <p className="text-body-sm text-subtle-foreground">
          {DELETED_PLACEHOLDER}
        </p>
      ) : (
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

            {canReply && !comment.isPending ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setReplying((open) => !open)}
              >
                {REPLY_LABEL}
              </Button>
            ) : null}
          </div>

          {comment.replyTo ? (
            <p className="text-label text-muted-foreground">
              {REPLY_TO_PREFIX}
              {comment.replyTo.name}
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
      )}

      {comment.replies.length > 0 ? (
        <ul className="flex list-none flex-col gap-3">
          {comment.replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              postId={postId}
              canReply={canReply}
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
  const { toast } = useToast();
  const [comments, setComments] = useState(initialComments);
  const [nextCursor, setNextCursor] = useState(initialNextCursor);
  // The server page this state was built from. router.refresh() re-renders the
  // section but keeps the state below, so a new page must replace it on render.
  const [serverPage, setServerPage] = useState(initialComments);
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

  return (
    <div className="flex flex-col gap-4">
      {comments.length === 0 ? (
        <p className="text-body-sm text-muted-foreground">{EMPTY_MESSAGE}</p>
      ) : (
        <ul className="flex list-none flex-col gap-4">
          {comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              postId={postId}
              canReply={canReply}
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
    </div>
  );
}
