"use server";

import { revalidatePath } from "next/cache";

import { BANNED_USER_MESSAGE } from "@/src/lib/constants/ban.constants";
import { requireActiveUser, requireUser } from "@/src/lib/dal";
import {
  deleteExpiredNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/src/lib/db/notifications";
import { notificationIdSchema } from "@/src/lib/validations/notification.schema";

export type NotificationActionResult =
  | { ok: true }
  | { ok: false; error: string };

const INVALID_ID = "شناسه‌ی اعلان نامعتبر است.";
const UPDATE_FAILED = "خطا در به‌روزرسانی اعلان‌ها. دوباره تلاش کنید.";

export async function markNotificationReadAction(
  id: number,
): Promise<NotificationActionResult> {
  // requireUser throws a redirect, so it stays outside the try block.
  const user = await requireUser();

  const activeUser = await requireActiveUser(user.id);
  if (!activeUser.ok) return { ok: false, error: BANNED_USER_MESSAGE };

  // Nothing reaches the database before the untrusted id is validated.
  const parsed = notificationIdSchema.safeParse(id);
  if (!parsed.success) {
    return { ok: false, error: INVALID_ID };
  }

  const now = Date.now();

  try {
    await markNotificationRead(user.id, parsed.data, now);

    // The only place a read notification is physically deleted, so there is no
    // cron: this user's rows are swept each time they mark anything read.
    await deleteExpiredNotifications(user.id, now);
  } catch (error) {
    console.error("[notifications] mark read failed", error);
    return { ok: false, error: UPDATE_FAILED };
  }

  // The bell lives in the dashboard header, so the layout is what to refresh.
  revalidatePath("/dashboard", "layout");
  return { ok: true };
}

export async function markAllNotificationsReadAction(): Promise<NotificationActionResult> {
  const user = await requireUser();

  const activeUser = await requireActiveUser(user.id);
  if (!activeUser.ok) return { ok: false, error: BANNED_USER_MESSAGE };

  const now = Date.now();

  try {
    await markAllNotificationsRead(user.id, now);
    await deleteExpiredNotifications(user.id, now);
  } catch (error) {
    console.error("[notifications] mark all read failed", error);
    return { ok: false, error: UPDATE_FAILED };
  }

  revalidatePath("/dashboard", "layout");
  return { ok: true };
}
