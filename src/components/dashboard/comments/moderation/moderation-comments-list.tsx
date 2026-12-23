"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { moderateComments } from "@/src/app/dashboard/admin/comments/actions";
import { Button } from "@/src/components/common/Button";
import CommentStatusBadge from "@/src/components/dashboard/comments/comment-status-badge";
import ModerationReasonDialog from "@/src/components/dashboard/comments/moderation/moderation-reason-dialog";
import Avatar from "@/src/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuItem,
} from "@/src/components/ui/dropdown-menu";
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
import { cn } from "@/src/lib/utils/ui.utils";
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

const ACTION_LABELS: Record<CommentModerationAction, string> = {
  approve: "تأیید",
  reject: "رد",
  spam: "هرزنامه",
  delete: "حذف",
};

const ACTION_ORDER: readonly CommentModerationAction[] = [
  "approve",
  "reject",
  "spam",
  "delete",
];

const SELECTED_LABEL = "دیدگاه انتخاب شده است.";
const POST_PREFIX = "نوشته:";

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

// The two most likely actions stay on the row; the rest move to the menu.
function getRowActions(status: CommentStatus) {
  const primary: CommentModerationAction[] = [];

  if (canApply(status, "approve")) primary.push("approve");
  if (
    (status === "PENDING" || status === "APPROVED") &&
    canApply(status, "reject")
  ) {
    primary.push("reject");
  }

  const menu = ACTION_ORDER.filter(
    (action) => canApply(status, action) && !primary.includes(action),
  );

  return { primary, menu };
}

function PostLink({ post }: { post: ModerationCommentListItem["post"] }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      title={post.title}
      className="focus-ring motion-fast block min-w-0 truncate rounded-control text-label-md text-primary hover:underline"
    >
      {post.title}
    </Link>
  );
}

function CommentBody({
  item,
  clamp,
}: {
  item: ModerationCommentListItem;
  clamp: "line-clamp-2" | "line-clamp-3";
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      {/* Plain text only: a comment body must never render Markdown or HTML. */}
      <p
        dir="auto"
        title={item.body}
        className={cn(
          "whitespace-pre-line break-words text-body-sm text-foreground",
          clamp,
        )}
      >
        {item.body}
      </p>
      {item.parentSnippet !== null ? (
        <span className="min-w-0 truncate text-label-sm text-subtle-foreground">
          <span className="sr-only">در پاسخ به: </span>
          در پاسخ به «{item.parentSnippet}»
        </span>
      ) : null}
    </div>
  );
}

function AuthorCell({
  author,
}: {
  author: ModerationCommentListItem["author"];
}) {
  return (
    <div className="flex min-w-0 flex-1 items-center gap-2.5">
      <Avatar name={author.name} size="sm" />
      <div className="flex min-w-0 flex-col">
        <span className="truncate text-label-md text-foreground">
          {author.name}
        </span>
        <span
          dir="ltr"
          className="truncate text-start text-label-sm text-subtle-foreground"
        >
          {author.email}
        </span>
      </div>
    </div>
  );
}

function StatusCell({ item }: { item: ModerationCommentListItem }) {
  return (
    <div className="flex min-w-0 flex-col items-start gap-1">
      <CommentStatusBadge status={item.status} />
      {item.moderatorName !== null ? (
        <span className="max-w-full truncate text-label-sm text-subtle-foreground">
          {item.moderatorName}
        </span>
      ) : null}
    </div>
  );
}

type RowActionsProps = {
  status: CommentStatus;
  pending: boolean;
  onRun: (action: Exclude<CommentModerationAction, "reject">) => void;
  onReject: () => void;
  /** Mobile footer stretches the primary buttons to equal width. */
  stretch?: boolean;
};

function RowActions({
  status,
  pending,
  onRun,
  onReject,
  stretch = false,
}: RowActionsProps) {
  const { primary, menu } = getRowActions(status);

  function runAction(action: CommentModerationAction) {
    if (action === "reject") {
      onReject();
      return;
    }

    onRun(action);
  }

  return (
    <div
      className={cn(
        "flex items-center gap-2",
        stretch ? "w-full" : "flex-nowrap justify-end whitespace-nowrap",
      )}
    >
      {primary.map((action) => (
        <Button
          key={action}
          size="sm"
          variant={action === "approve" ? "soft" : "outline"}
          disabled={pending}
          className={stretch ? "flex-1" : undefined}
          onClick={() => runAction(action)}
        >
          {ACTION_LABELS[action]}
        </Button>
      ))}

      {menu.length > 0 ? (
        <DropdownMenu
          label="عملیات بیشتر"
          className={stretch ? "shrink-0" : undefined}
        >
          {menu.map((action) => (
            <DropdownMenuItem
              key={action}
              variant={action === "delete" ? "danger" : "default"}
              disabled={pending}
              onClick={() => runAction(action)}
            >
              {ACTION_LABELS[action]}
            </DropdownMenuItem>
          ))}
        </DropdownMenu>
      ) : null}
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

  function rowActions(item: ModerationCommentListItem, stretch = false) {
    if (deleted) return null;

    return (
      <RowActions
        status={item.status}
        pending={pending}
        onRun={(action) => run([item.id], action)}
        onReject={() => setRejectIds([item.id])}
        stretch={stretch}
      />
    );
  }

  return (
    <div className="flex flex-col">
      {!deleted && selected.size > 0 ? (
        <div className="sticky top-14 z-10 m-3 flex flex-col gap-2 rounded-control border border-border bg-surface p-3 shadow-card md:flex-row md:items-center md:justify-between lg:top-16">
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

      <div className="hidden md:block">
        <Table
          caption="فهرست دیدگاه‌ها برای مدیریت"
          className="table-fixed min-w-5xl"
        >
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              {deleted ? null : (
                <TableHead className="w-10 px-3">
                  <SelectionCheckbox
                    checked={allSelected}
                    label="انتخاب همه‌ی دیدگاه‌های این صفحه"
                    disabled={items.length === 0 || pending}
                    onChange={toggleAll}
                  />
                </TableHead>
              )}
              <TableHead className="w-40 whitespace-nowrap">نویسنده</TableHead>
              <TableHead>دیدگاه</TableHead>
              <TableHead className="w-36 whitespace-nowrap">
                نوشته مرتبط
              </TableHead>
              <TableHead className="w-32 whitespace-nowrap">وضعیت</TableHead>
              <TableHead className="w-28 whitespace-nowrap">تاریخ</TableHead>
              <TableHead className="w-44 whitespace-nowrap text-end">
                عملیات
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => {
              const isSelected = selected.has(item.id);

              return (
                <TableRow
                  key={item.id}
                  className={cn(
                    isSelected && "bg-primary-soft/40 hover:bg-primary-soft/40",
                  )}
                >
                  {deleted ? null : (
                    <TableCell className="px-3">
                      <SelectionCheckbox
                        checked={isSelected}
                        label={`انتخاب دیدگاه ${item.author.name}`}
                        disabled={pending}
                        onChange={() => toggle(item.id)}
                      />
                    </TableCell>
                  )}
                  <TableCell>
                    <AuthorCell author={item.author} />
                  </TableCell>
                  <TableCell>
                    <CommentBody item={item} clamp="line-clamp-2" />
                  </TableCell>
                  <TableCell>
                    <PostLink post={item.post} />
                  </TableCell>
                  <TableCell>
                    <StatusCell item={item} />
                  </TableCell>
                  <TableCell>
                    <time
                      dateTime={item.createdAt.toISOString()}
                      className="whitespace-nowrap text-body-sm text-muted-foreground tabular-nums"
                    >
                      {formatDate(item.createdAt.toISOString())}
                    </time>
                  </TableCell>
                  <TableCell className="text-end">
                    {rowActions(item)}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <ul className="flex flex-col divide-y divide-rule-line md:hidden">
        {items.map((item) => (
          <li key={item.id}>
            <article className="flex flex-col gap-3 p-4">
              <div className="flex min-w-0 items-start justify-between gap-2">
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  {deleted ? null : (
                    <SelectionCheckbox
                      checked={selected.has(item.id)}
                      label={`انتخاب دیدگاه ${item.author.name}`}
                      disabled={pending}
                      onChange={() => toggle(item.id)}
                    />
                  )}
                  <AuthorCell author={item.author} />
                </div>
                <CommentStatusBadge
                  status={item.status}
                  className="shrink-0"
                />
              </div>

              <CommentBody item={item} clamp="line-clamp-3" />

              <div className="flex min-w-0 items-center gap-1.5 rounded-control border border-rule-line bg-surface-notebook px-3 py-2">
                <span className="shrink-0 text-label-sm text-subtle-foreground">
                  {POST_PREFIX}
                </span>
                <PostLink post={item.post} />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <time
                  dateTime={item.createdAt.toISOString()}
                  className="text-label-sm text-subtle-foreground tabular-nums"
                >
                  {formatDate(item.createdAt.toISOString())}
                </time>
                {item.moderatorName !== null ? (
                  <span className="max-w-full truncate text-label-sm text-subtle-foreground">
                    {item.moderatorName}
                  </span>
                ) : null}
              </div>

              {deleted ? null : rowActions(item, true)}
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
