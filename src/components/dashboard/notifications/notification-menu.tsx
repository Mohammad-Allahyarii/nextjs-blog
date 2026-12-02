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
        <span className="relative grid place-items-center">
          <Icon name="notifications" className="size-5" />
          {unreadCount > 0 ? (
            <span className="absolute -end-2 -top-2">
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
      <div className="flex w-80 max-w-[80vw] flex-col gap-1">
        <div className="flex items-center justify-between gap-2 border-b border-border px-2 pb-2">
          <p className="text-body-sm font-bold text-foreground">اعلان‌ها</p>
          {unreadCount > 0 ? (
            <button
              type="button"
              onClick={markAllRead}
              className="focus-ring motion-fast rounded-control px-2 py-1 text-label text-primary hover:bg-surface-muted"
            >
              همه را خوانده‌شده کن
            </button>
          ) : null}
        </div>

        {items.length === 0 ? (
          <p className="px-3 py-6 text-center text-body-sm text-muted-foreground">
            اعلانی وجود ندارد.
          </p>
        ) : (
          <ul className="max-h-96 overflow-y-auto">
            {items.map((item) => {
              const content = (
                <>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "mt-1.5 size-1.5 shrink-0 rounded-chip",
                      item.isRead ? "bg-transparent" : "bg-primary",
                    )}
                  />
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-body-sm text-foreground">
                      {item.message}
                    </span>
                    {item.reason !== null ? (
                      <span className="line-clamp-2 text-label text-muted-foreground">
                        دلیل: {item.reason}
                      </span>
                    ) : null}
                    <span className="text-label text-muted-foreground">
                      {item.timeLabel}
                    </span>
                  </span>
                </>
              );

              return (
                <li key={item.id}>
                  {/* Navigation is never cancelled: the row is marked read
                      while the browser follows the link. */}
                  {item.href === null ? (
                    <div className="flex gap-2 px-2 py-2">{content}</div>
                  ) : (
                    <Link
                      href={item.href}
                      onClick={() => {
                        if (!item.isRead) markRead(item.id);
                      }}
                      className="focus-ring motion-fast flex gap-2 rounded-control px-2 py-2 hover:bg-surface-muted"
                    >
                      {content}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        <p className="border-t border-border px-2 pt-2 text-label text-muted-foreground">
          اعلان‌های خوانده‌شده پس از ۲۴ ساعت حذف می‌شوند.
        </p>
      </div>
    </DropdownMenu>
  );
}
