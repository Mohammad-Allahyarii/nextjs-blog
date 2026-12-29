"use client";

import Link from "next/link";
import { startTransition } from "react";

import {
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/src/app/dashboard/notifications/actions";
import Icon from "@/src/components/icons/icon";
import Badge from "@/src/components/ui/badge";
import { DropdownMenu } from "@/src/components/ui/dropdown-menu";
import { useToast } from "@/src/components/ui/toast";
import { formatBadgeCount } from "@/src/lib/utils/nav-badge.utils";
import { cn } from "@/src/lib/utils/ui.utils";

export type NotificationMenuItem = {
  id: number;
  message: string;
  reason: string | null;
  href: string | null;
  isRead: boolean;
  timeLabel: string;
};

type NotificationMenuProps = {
  items: NotificationMenuItem[];
  unreadCount: number;
};

const unreadLabel = new Intl.NumberFormat("fa-IR");

export default function NotificationMenu({
  items,
  unreadCount,
}: NotificationMenuProps) {
  const { toast } = useToast();

  // A failed action must not look like a success, so the error is shown as is.
  function reportFailure(result: { ok: false; error: string } | { ok: true }) {
    if (!result.ok) toast({ title: result.error, variant: "danger" });
  }

  function markAllRead() {
    startTransition(async () => {
      reportFailure(await markAllNotificationsReadAction());
    });
  }

  function markRead(id: number) {
    startTransition(async () => {
      reportFailure(await markNotificationReadAction(id));
    });
  }

  const label =
    unreadCount > 0
      ? `اعلان‌ها، ${unreadLabel.format(unreadCount)} خوانده‌نشده`
      : "اعلان‌ها";

  // One string for the pill and its accessible name, so the two always agree.
  const badgeText = formatBadgeCount(unreadCount);

  return (
    <DropdownMenu
      label={label}
      trigger={
        // The wrapper fills the trigger button, so the badge sits on the button
        // corner just above the glyph and never covers the bell.
        <span className="relative grid size-full place-items-center">
          <Icon name="notifications" className="size-5" />
          {unreadCount > 0 ? (
            <span className="absolute -end-2 -top-2.5">
              <Badge
                variant="info"
                aria-label={badgeText}
                className="min-w-5 justify-center px-1"
              >
                {badgeText}
              </Badge>
            </span>
          ) : null}
        </span>
      }
    >
      <div className="flex w-96 max-w-[80vw] flex-col">
        <div className="flex items-center justify-between gap-2 border-b border-border bg-surface-notebook px-4 py-3">
          <div className="flex items-center gap-2">
            <p className="text-title-md text-foreground">اعلان‌ها</p>
            {unreadCount > 0 ? (
              <Badge variant="info">{`${badgeText} جدید`}</Badge>
            ) : null}
          </div>
          {unreadCount > 0 ? (
            <button
              type="button"
              onClick={markAllRead}
              className="focus-ring motion-fast rounded-control px-2 py-1 text-label-sm text-primary hover:text-primary-hover"
            >
              همه را خوانده‌شده کن
            </button>
          ) : null}
        </div>

        {items.length === 0 ? (
          <p className="bg-surface px-4 py-8 text-center text-body-sm text-muted-foreground">
            اعلانی وجود ندارد.
          </p>
        ) : (
          <ul className="max-h-96 min-h-0 divide-y divide-rule-line overflow-y-auto overscroll-contain">
            {items.map((item) => {
              const content = (
                <>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "grid size-9 shrink-0 place-items-center rounded-control",
                      item.isRead
                        ? "bg-surface-muted text-muted-foreground"
                        : "bg-primary-soft text-primary-soft-foreground",
                    )}
                  >
                    <Icon name="notifications" className="size-5" />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span
                      className={cn(
                        "text-body-sm",
                        item.isRead
                          ? "text-muted-foreground"
                          : "text-foreground",
                      )}
                    >
                      {item.message}
                    </span>
                    {item.reason !== null ? (
                      <span className="line-clamp-2 text-label-sm text-muted-foreground">
                        دلیل: {item.reason}
                      </span>
                    ) : null}
                    <span className="text-label-sm text-subtle-foreground">
                      {item.timeLabel}
                    </span>
                  </span>
                  {item.isRead ? null : (
                    // The wrapper is positioned so the screen-reader-only text
                    // stays in this row instead of stretching the panel's scroll area.
                    <span className="relative mt-2 shrink-0">
                      <span
                        aria-hidden="true"
                        className="block size-2 rounded-chip bg-primary"
                      />
                      <span className="sr-only">خوانده‌نشده</span>
                    </span>
                  )}
                </>
              );

              return (
                <li key={item.id}>
                  {/* Navigation is never cancelled: the row is marked read
                      while the browser follows the link. */}
                  {item.href === null ? (
                    <div
                      className={cn(
                        "flex items-start gap-3 px-4 py-4",
                        item.isRead
                          ? "bg-surface"
                          : "bg-surface-notebook",
                      )}
                    >
                      {content}
                    </div>
                  ) : (
                    <Link
                      href={item.href}
                      onClick={() => {
                        if (!item.isRead) markRead(item.id);
                      }}
                      className={cn(
                        "focus-ring motion-fast flex items-start gap-3 px-4 py-4 hover:bg-surface-muted",
                        item.isRead
                          ? "bg-surface"
                          : "bg-surface-notebook",
                      )}
                    >
                      {content}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        <p className="border-t border-border bg-surface-notebook px-4 py-3 text-label-sm text-subtle-foreground">
          اعلان‌های خوانده‌شده پس از ۲۴ ساعت حذف می‌شوند.
        </p>
      </div>
    </DropdownMenu>
  );
}
