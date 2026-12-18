import "server-only";

import { SITE_SETTINGS_ID } from "@/src/lib/constants/settings.constants";
import { db } from "@/src/lib/db";

// A fresh database may not have the singleton row yet, and a read must never
// create it, so a missing row resolves to the schema defaults.
export async function getSiteSettings(): Promise<{
  requirePostApproval: boolean;
  requireCommentApproval: boolean;
  featuredPostId: number | null;
}> {
  const settings = await db.siteSetting.findUnique({
    where: { id: SITE_SETTINGS_ID },
    select: {
      requirePostApproval: true,
      requireCommentApproval: true,
      featuredPostId: true,
    },
  });

  // The fallbacks repeat the schema defaults, so a missing row behaves like a
  // freshly migrated one.
  return {
    requirePostApproval: settings?.requirePostApproval ?? false,
    requireCommentApproval: settings?.requireCommentApproval ?? true,
    featuredPostId: settings?.featuredPostId ?? null,
  };
}
