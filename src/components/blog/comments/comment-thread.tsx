"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState, type ReactNode } from "react";

import { Button } from "@/src/components/common/Button";
import Avatar from "@/src/components/ui/avatar";
import Badge from "@/src/components/ui/badge";
import type {
  CommentNodeDto,
  CommentReplyDto,
  CommentReplyTarget,
  VisibleCommentDto,
  VisibleCommentReplyDto,
} from "@/src/lib/types/comment.types";
import { cn } from "@/src/lib/utils/ui.utils";
import CommentForm from "./comment-form";

const DELETED_PLACEHOLDER = "این کامنت حذف شده است";
const DELETED_PARENT = "در پاسخ به یک کامنت حذف‌شده";
const PENDING_LABEL = "در انتظار تأیید";
const REPLY_LABEL = "پاسخ";
const REPLY_TO_PREFIX = "در پاسخ به";
const DELETE_LABEL = "حذف";

// One speed for the small crossfades, so every change feels the same.
const FADE_SECONDS = 0.15;

type VisibleComment = VisibleCommentDto | VisibleCommentReplyDto;

// Fixed time zone and locale, so the server and the browser render the same text.
const commentDateFormatter = new Intl.DateTimeFormat("fa-IR", {
  dateStyle: "medium",
  timeZone: "Asia/Tehran",
});

function formatCommentDate(createdAt: string): string {
  const date = new Date(createdAt);

  return Number.isNaN(date.getTime()) ? "—" : commentDateFormatter.format(date);
}

type NodeFrameProps = {
  id: number;
  className?: string;
  /** True only for the comment the viewer has just written. */
  entering: boolean;
  onEntered: (id: number) => void;
  children: ReactNode;
};

/**
 * The anchor, the entry animation and the exit animation of one comment. A node
 * that is not entering starts with `initial={false}`, so the first load and
 * "load more" never animate.
 */
function NodeFrame({
  id,
  className,
  entering,
  onEntered,
  children,
}: NodeFrameProps) {
  const reduceMotion = useReducedMotion();

  const entry = reduceMotion
    ? { opacity: 0 }
    : { opacity: 0, y: 12, height: 0 };
  const settled = reduceMotion
    ? { opacity: 1 }
    : { opacity: 1, y: 0, height: "auto" };

  return (
    <motion.li
      id={`comment-${id}`}
      // The height animation needs the overflow hidden, and the class is only
      // there while the node enters, so no shadow is clipped afterwards.
      className={cn("scroll-mt-24", entering && "overflow-hidden", className)}
      initial={entering ? entry : false}
      animate={settled}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      onAnimationComplete={entering ? () => onEntered(id) : undefined}
    >
      {children}
    </motion.li>
  );
}

type CrossfadeProps = {
  /** False while the comment is a placeholder, so the two states crossfade. */
  visible: boolean;
  children: (state: "comment" | "placeholder") => ReactNode;
};

/**
 * A deleted comment keeps its place in the thread, so the content of the node
 * changes instead of the node itself. This crossfades the two states.
 */
function Crossfade({ visible, children }: CrossfadeProps) {
  const reduceMotion = useReducedMotion();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={visible ? "comment" : "placeholder"}
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={reduceMotion ? undefined : { opacity: 0 }}
        transition={{ duration: FADE_SECONDS, ease: "easeOut" }}
      >
        {children(visible ? "comment" : "placeholder")}
      </motion.div>
    </AnimatePresence>
  );
}

function PlaceholderRow({ size }: { size: "md" | "sm" }) {
  return (
    <div className="flex items-center gap-3">
      <span
        aria-hidden="true"
        className={cn(
          "shrink-0 rounded-chip bg-surface-muted",
          size === "md" ? "size-10" : "size-8",
        )}
      />
      <p className="text-body-sm text-subtle-foreground">
        {DELETED_PLACEHOLDER}
      </p>
    </div>
  );
}

function ReplyTo({ replyTo }: { replyTo: CommentReplyTarget | null }) {
  // A reply whose parent is hidden from this viewer keeps no name, so it only
  // says that the parent is gone.
  if (replyTo === null) {
    return <p className="text-label text-subtle-foreground">{DELETED_PARENT}</p>;
  }

  return (
    <p className="text-label text-muted-foreground">
      {REPLY_TO_PREFIX}{" "}
      <a
        href={`#comment-${replyTo.commentId}`}
        className="focus-ring rounded-control text-primary hover:underline"
      >
        @{replyTo.name}
      </a>
    </p>
  );
}

type CommentContentProps = {
  comment: VisibleComment;
  replyTo: CommentReplyTarget | null;
  isReply: boolean;
  postId: number;
  canReply: boolean;
  deleting: boolean;
  highlighted: boolean;
  onDelete: (commentId: number) => void;
  onCreated: (commentId: number, thread: CommentNodeDto | null) => void;
  onHighlighted: (id: number) => void;
};

function CommentContent({
  comment,
  replyTo,
  isReply,
  postId,
  canReply,
  deleting,
  highlighted,
  onDelete,
  onCreated,
  onHighlighted,
}: CommentContentProps) {
  const reduceMotion = useReducedMotion();
  const [replying, setReplying] = useState(false);

  return (
    <div className="relative flex flex-col gap-2 rounded-control">
      {highlighted ? (
        /* The highlight is an overlay with a token colour, so it fades out
           without animating a colour value. */
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-control bg-primary-soft"
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0.9 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease: "easeOut" }}
          onAnimationComplete={() => onHighlighted(comment.id)}
        />
      ) : null}

      {/* Only the avatar, the name and the date: the row must stay one line on
          a 320px screen. */}
      <div className="flex min-w-0 items-center gap-3">
        <Avatar
          name={comment.author.name}
          src={comment.author.image}
          size={isReply ? "sm" : "md"}
        />
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-body-sm font-semibold text-foreground">
            {comment.author.name}
          </span>
          <time
            dateTime={comment.createdAt}
            className="text-label text-subtle-foreground"
          >
            {formatCommentDate(comment.createdAt)}
          </time>
        </div>
      </div>

      {isReply ? <ReplyTo replyTo={replyTo} /> : null}

      {/* Plain text on purpose: no Markdown, no HTML and no auto-linking.
          `dir` follows the text, so a Latin comment still reads correctly. */}
      <p
        dir="auto"
        className="whitespace-pre-line break-words text-start text-body-sm text-foreground sm:text-body-md"
      >
        {comment.body}
      </p>

      <div className="flex flex-wrap items-center gap-1">
        {canReply && !comment.isPending ? (
          <Button
            variant="ghost"
            size="sm"
            className="min-h-10 sm:min-h-9"
            aria-expanded={replying}
            onClick={() => setReplying((open) => !open)}
          >
            {REPLY_LABEL}
          </Button>
        ) : null}
        {comment.canDelete ? (
          <Button
            variant="ghost"
            size="sm"
            className="min-h-10 text-danger hover:bg-danger-soft hover:text-danger sm:min-h-9"
            disabled={deleting}
            onClick={() => onDelete(comment.id)}
          >
            {DELETE_LABEL}
          </Button>
        ) : null}
        {/* The pending badge moved out of the header, which holds nothing else. */}
        {comment.isPending ? (
          <Badge variant="warning">{PENDING_LABEL}</Badge>
        ) : null}
      </div>

      <AnimatePresence initial={false}>
        {replying ? (
          <motion.div
            className="overflow-hidden"
            initial={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={reduceMotion ? { opacity: 1 } : { height: "auto", opacity: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            <CommentForm
              postId={postId}
              parentId={comment.id}
              onSuccess={() => setReplying(false)}
              onCreated={onCreated}
            />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

type SharedNodeProps = {
  postId: number;
  canReply: boolean;
  deleting: boolean;
  newId: number | null;
  highlightId: number | null;
  onDelete: (commentId: number) => void;
  onCreated: (commentId: number, thread: CommentNodeDto | null) => void;
  onEntered: (id: number) => void;
  onHighlighted: (id: number) => void;
};

function CommentReply({
  reply,
  postId,
  canReply,
  deleting,
  newId,
  highlightId,
  onDelete,
  onCreated,
  onEntered,
  onHighlighted,
}: SharedNodeProps & { reply: CommentReplyDto }) {
  return (
    <NodeFrame
      id={reply.id}
      entering={newId === reply.id}
      onEntered={onEntered}
      className={cn(
        "relative pb-4 ps-5 last:pb-0",
        // The vertical line is drawn by each reply, so it grows with the list
        // and can never overflow while a reply animates.
        "before:absolute before:start-0 before:top-0 before:h-full before:w-px before:bg-border",
        // The last reply ends the line in the middle of its own avatar.
        "last:before:h-4",
        // The short branch that joins the line to the reply avatar.
        "after:absolute after:start-0 after:top-4 after:h-px after:w-5 after:bg-border",
      )}
    >
      <Crossfade visible={!reply.placeholder}>
        {(state) =>
          state === "comment" && !reply.placeholder ? (
            <CommentContent
              comment={reply}
              replyTo={reply.replyTo}
              isReply
              postId={postId}
              canReply={canReply}
              deleting={deleting}
              highlighted={highlightId === reply.id}
              onDelete={onDelete}
              onCreated={onCreated}
              onHighlighted={onHighlighted}
            />
          ) : (
            <PlaceholderRow size="sm" />
          )
        }
      </Crossfade>
    </NodeFrame>
  );
}

type CommentThreadProps = SharedNodeProps & {
  thread: CommentNodeDto;
};

/** One card per thread: the root comment, then every reply at one level. */
export default function CommentThread({
  thread,
  postId,
  canReply,
  deleting,
  newId,
  highlightId,
  onDelete,
  onCreated,
  onEntered,
  onHighlighted,
}: CommentThreadProps) {
  return (
    <NodeFrame
      id={thread.id}
      entering={newId === thread.id}
      onEntered={onEntered}
    >
      <article className="flex flex-col gap-3 rounded-card border border-border bg-surface p-card shadow-card">
        <Crossfade visible={!thread.placeholder}>
          {(state) =>
            state === "comment" && !thread.placeholder ? (
              <CommentContent
                comment={thread}
                replyTo={null}
                isReply={false}
                postId={postId}
                canReply={canReply}
                deleting={deleting}
                highlighted={highlightId === thread.id}
                onDelete={onDelete}
                onCreated={onCreated}
                onHighlighted={onHighlighted}
              />
            ) : (
              <PlaceholderRow size="md" />
            )
          }
        </Crossfade>

        {thread.replies.length > 0 ? (
          /* ps-5 puts the drawn line under the middle of the root avatar. */
          <ul className="flex list-none flex-col ps-5">
            <AnimatePresence initial={false}>
              {thread.replies.map((reply) => (
                <CommentReply
                  key={reply.id}
                  reply={reply}
                  postId={postId}
                  canReply={canReply}
                  deleting={deleting}
                  newId={newId}
                  highlightId={highlightId}
                  onDelete={onDelete}
                  onCreated={onCreated}
                  onEntered={onEntered}
                  onHighlighted={onHighlighted}
                />
              ))}
            </AnimatePresence>
          </ul>
        ) : null}
      </article>
    </NodeFrame>
  );
}
