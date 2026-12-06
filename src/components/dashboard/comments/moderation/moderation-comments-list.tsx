"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { moderateComments } from "@/src/app/dashboard/admin/comments/actions";
import { Button } from "@/src/components/common/Button";
import CommentStatusBadge from "@/src/components/dashboard/comments/comment-status-badge";
import ModerationReasonDialog from "@/src/components/dashboard/comments/moderation/moderation-reason-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/components/ui/table";
import { useToast } from "@/src/components/ui/toast";
import type { CommentStatus } from "@/src/generated/prisma/enums";
import { COMMENT_MODERATION_MESSAGES } from "@/src/lib/constants/comment-moderation.constants";
import type { ModerationCommentListItem } from "@/src/lib/types/comment-moderation.types";
import { toPersianDigits } from "@/src/lib/utils/digits.utils";
import { formatDate } from "@/src/lib/utils/format-date";
import type { CommentModerationAction } from "@/src/lib/validations/comment-moderation.schema";

const SUCCESS_MESSAGES: Record<CommentModerationAction, string> = {
  approve: COMMENT_MODERATION_MESSAGES.approved,
  reject: COMMENT_MODERATION_MESSAGES.rejected,
  spam: COMMENT_MODERATION_MESSAGES.spammed,
  delete: COMMENT_MODERATION_MESSAGES.deleted,
};

const ERROR_MESSAGES = {
  invalid_input: COMMENT_MODERATION_MESSAGES.invalidInput,
  rate_limited: COMMENT_MODERATION_MESSAGES.rateLimited,
  generic: COMMENT_MODERATION_MESSAGES.genericError,
} as const;

const SELECTED_LABEL = "دیدگاه انتخاب شده است.";

type ModerationCommentsListProps = {
  items: ModerationCommentListItem[];
  /** The deleted view is read-only: its rows carry no actions at all. */
  deleted: boolean;
};

/** Actions that would not change anything are hidden. */
function canApply(status: CommentStatus, action: CommentModerationAction) {
  if (action === "approve") return status !== "APPROVED";
  if (action === "reject") return status !== "REJECTED";
  if (action === "spam") return status !== "SPAM";
  return true;
}

function PostLink({ post }: { post: ModerationCommentListItem["post"] }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="truncate text-label text-primary hover:underline"
    >
      {post.title}
    </Link>
  );
}

function CommentBody({ item }: { item: ModerationCommentListItem }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      {/* Plain text only: a comment body must never render Markdown or HTML. */}
      <p className="whitespace-pre-line break-words text-body-sm text-foreground">
        {item.body}
      </p>
      {item.parentSnippet !== null ? (
        <p className="border-s-2 border-border ps-2 text-label whitespace-pre-line break-words text-muted-foreground">
          <span className="sr-only">در پاسخ به: </span>
          {item.parentSnippet}
        </p>
      ) : null}
      <PostLink post={item.post} />
    </div>
  );
}

function AuthorCell({ author }: { author: ModerationCommentListItem["author"] }) {
  return (
    <div className="flex min-w-0 flex-col">
      <span className="truncate text-body-sm text-foreground">{author.name}</span>
      <span dir="ltr" className="truncate text-start text-label text-muted-foreground">
        {author.email}
      </span>
    </div>
  );
}

type RowActionsProps = {
  status: CommentStatus;
  pending: boolean;
  onRun: (action: Exclude<CommentModerationAction, "reject">) => void;
  onReject: () => void;
};

function RowActions({ status, pending, onRun, onReject }: RowActionsProps) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-1">
      {canApply(status, "approve") ? (
        <Button size="sm" variant="soft" disabled={pending} onClick={() => onRun("approve")}>
          تأیید
        </Button>
      ) : null}
      {canApply(status, "reject") ? (
        <Button size="sm" variant="outline" disabled={pending} onClick={onReject}>
          رد
        </Button>
      ) : null}
      {canApply(status, "spam") ? (
        <Button size="sm" variant="ghost" disabled={pending} onClick={() => onRun("spam")}>
          هرزنامه
        </Button>
      ) : null}
      <Button
        size="sm"
        variant="ghost"
        className="text-danger hover:bg-danger-soft hover:text-danger"
        disabled={pending}
        onClick={() => onRun("delete")}
      >
        حذف
      </Button>
    </div>
  );
}

function SelectionCheckbox({
  checked,
  label,
  disabled,
  onChange,
}: {
  checked: boolean;
  label: string;
  disabled?: boolean;
  onChange: () => void;
}) {
  return (
    <input
      type="checkbox"
      checked={checked}
      disabled={disabled}
      onChange={onChange}
      aria-label={label}
      className="focus-ring size-4 shrink-0 cursor-pointer rounded border-border accent-primary disabled:cursor-not-allowed"
    />
  );
}

export default function ModerationCommentsList({
  items,
  deleted,
}: ModerationCommentsListProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [selected, setSelected] = useState<ReadonlySet<number>>(new Set());
  const [rejectIds, setRejectIds] = useState<readonly number[] | null>(null);
  const [pending, startTransition] = useTransition();

  const allSelected =
    items.length > 0 && items.every((item) => selected.has(item.id));

  function toggle(id: number) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function toggleAll() {
    setSelected(allSelected ? new Set() : new Set(items.map((item) => item.id)));
  }

  function run(
    ids: readonly number[],
    action: CommentModerationAction,
    reason?: string,
  ) {
    if (ids.length === 0) return;

    startTransition(async () => {
      const result = await moderateComments({
        ids: [...ids],
        action,
        ...(reason === undefined ? {} : { reason }),
      });

      if (!result.ok) {
        toast({ title: ERROR_MESSAGES[result.error], variant: "danger" });
        return;
      }

      if (result.skipped > 0) {
        toast({
          title: SUCCESS_MESSAGES[action],
          description: `${toPersianDigits(String(result.skipped))} دیدگاه نادیده گرفته شد.`,
          variant: "success",
        });
      } else {
        toast({ title: SUCCESS_MESSAGES[action], variant: "success" });
      }

      setSelected(new Set());
      setRejectIds(null);
      router.refresh();
    });
  }

  function rowActions(item: ModerationCommentListItem) {
    if (deleted) return null;

    return (
      <RowActions
        status={item.status}
        pending={pending}
        onRun={(action) => run([item.id], action)}
        onReject={() => setRejectIds([item.id])}
      />
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {!deleted && selected.size > 0 ? (
        <div className="flex flex-col gap-2 rounded-card border border-border bg-surface p-3 md:flex-row md:items-center md:justify-between">
          <p className="text-body-sm text-foreground">
            {toPersianDigits(String(selected.size))} {SELECTED_LABEL}
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              disabled={pending}
              onClick={() => run([...selected], "approve")}
            >
              تأیید
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={pending}
              onClick={() => setRejectIds([...selected])}
            >
              رد
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={pending}
              onClick={() => run([...selected], "spam")}
            >
              هرزنامه
            </Button>
            <Button
              size="sm"
              variant="danger"
              disabled={pending}
              onClick={() => run([...selected], "delete")}
            >
              حذف
            </Button>
          </div>
        </div>
      ) : null}

      <div className="hidden overflow-hidden rounded-card border border-border bg-surface shadow-card md:block">
        <Table caption="فهرست دیدگاه‌ها برای مدیریت">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-10">
                {deleted ? null : (
                  <SelectionCheckbox
                    checked={allSelected}
                    label="انتخاب همه‌ی دیدگاه‌های این صفحه"
                    disabled={items.length === 0 || pending}
                    onChange={toggleAll}
                  />
                )}
              </TableHead>
              <TableHead>نویسنده</TableHead>
              <TableHead className="w-[40%]">دیدگاه</TableHead>
              <TableHead>تاریخ</TableHead>
              <TableHead>وضعیت</TableHead>
              <TableHead>مدیر</TableHead>
              <TableHead className="text-end">عملیات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id}>
                <TableCell>
                  {deleted ? null : (
                    <SelectionCheckbox
                      checked={selected.has(item.id)}
                      label={`انتخاب دیدگاه ${item.author.name}`}
                      disabled={pending}
                      onChange={() => toggle(item.id)}
                    />
                  )}
                </TableCell>
                <TableCell>
                  <AuthorCell author={item.author} />
                </TableCell>
                <TableCell>
                  <CommentBody item={item} />
                </TableCell>
                <TableCell className="whitespace-nowrap text-body-sm text-muted-foreground">
                  {formatDate(item.createdAt.toISOString())}
                </TableCell>
                <TableCell>
                  <CommentStatusBadge status={item.status} />
                </TableCell>
                <TableCell className="whitespace-nowrap text-body-sm text-muted-foreground">
                  {item.moderatorName ?? "—"}
                </TableCell>
                <TableCell className="text-end">
                  {rowActions(item)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ul className="flex flex-col gap-3 md:hidden">
        {items.map((item) => (
          <li key={item.id}>
            <article className="rounded-card border border-border bg-surface p-card shadow-card">
              <div className="flex items-start justify-between gap-2">
                <AuthorCell author={item.author} />
                {deleted ? null : (
                  <SelectionCheckbox
                    checked={selected.has(item.id)}
                    label={`انتخاب دیدگاه ${item.author.name}`}
                    disabled={pending}
                    onChange={() => toggle(item.id)}
                  />
                )}
              </div>

              <div className="mt-3">
                <CommentBody item={item} />
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                <div className="flex flex-wrap items-center gap-2">
                  <CommentStatusBadge status={item.status} />
                  <span className="text-label text-subtle-foreground">
                    {formatDate(item.createdAt.toISOString())}
                  </span>
                </div>
                <span className="text-label text-muted-foreground">
                  {item.moderatorName ?? "—"}
                </span>
              </div>

              {rowActions(item)}
            </article>
          </li>
        ))}
      </ul>

      {rejectIds !== null ? (
        <ModerationReasonDialog
          open
          count={rejectIds.length}
          pending={pending}
          onClose={() => setRejectIds(null)}
          onConfirm={(reason) => run(rejectIds, "reject", reason)}
        />
      ) : null}
    </div>
  );
}
