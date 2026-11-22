import "server-only";

import { SITE_SETTINGS_ID } from "@/src/lib/constants/settings.constants";
import { db } from "@/src/lib/db";

// A fresh database may not have the singleton row yet, and a read must never
// create it, so a missing row resolves to the schema defaults.
export async function getSiteSettings(): Promise<{ requirePostApproval: boolean }> {
  const settings = await db.siteSetting.findUnique({
    where: { id: SITE_SETTINGS_ID },
    select: { requirePostApproval: true },
  });

  return { requirePostApproval: settings?.requirePostApproval ?? false };
}
