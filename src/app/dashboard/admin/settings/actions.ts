"use server";

import { revalidatePath } from "next/cache";
import { SITE_SETTINGS_ID } from "@/src/lib/constants/settings.constants";
import { logAudit } from "@/src/lib/audit";
import { requirePermission } from "@/src/lib/dal";
import { db } from "@/src/lib/db";
import { getSiteSettings } from "@/src/lib/db/settings";
import type { SettingsActionState } from "@/src/lib/types/settings.types";
import { updateSiteSettingsSchema } from "@/src/lib/validations/settings.schema";

const SETTINGS_PATH = "/dashboard/admin/settings";
const SUCCESS_MESSAGE = "تنظیمات ذخیره شد.";
const UNCHANGED_MESSAGE = "تغییری برای ذخیره وجود ندارد.";
const GENERIC_ERROR = "ذخیره‌ی تنظیمات انجام نشد. لطفاً دوباره تلاش کنید.";

export async function updateSiteSettingsAction(
  _previousState: SettingsActionState,
  formData: FormData,
): Promise<SettingsActionState> {
  // Permission is checked before anything coming from the browser is read.
  const session = await requirePermission({ settings: ["manage"] });

  // Internal errors stay on the server: the browser only sees a generic message.
  try {
    const parsed = updateSiteSettingsSchema.safeParse({
      requirePostApproval: formData.get("requirePostApproval") ?? undefined,
      requireCommentApproval:
        formData.get("requireCommentApproval") ?? undefined,
    });
    if (!parsed.success) return { status: "error", message: GENERIC_ERROR };

    const { requirePostApproval, requireCommentApproval } = parsed.data;

    const current = await getSiteSettings();
    if (
      current.requirePostApproval === requirePostApproval &&
      current.requireCommentApproval === requireCommentApproval
    ) {
      return { status: "unchanged", message: UNCHANGED_MESSAGE };
    }

    await db.siteSetting.upsert({
      where: { id: SITE_SETTINGS_ID },
      update: { requirePostApproval, requireCommentApproval },
      create: {
        id: SITE_SETTINGS_ID,
        requirePostApproval,
        requireCommentApproval,
      },
    });

    // Audited only after the mutation succeeded.
    await logAudit({
      actorId: session.user.id,
      action: "settings:update",
      targetType: "SiteSetting",
      targetId: String(SITE_SETTINGS_ID),
      meta: {
        requirePostApproval: {
          from: current.requirePostApproval,
          to: requirePostApproval,
        },
        requireCommentApproval: {
          from: current.requireCommentApproval,
          to: requireCommentApproval,
        },
      },
    });

    revalidatePath(SETTINGS_PATH);
    return { status: "success", message: SUCCESS_MESSAGE };
  } catch {
    return { status: "error", message: GENERIC_ERROR };
  }
}
