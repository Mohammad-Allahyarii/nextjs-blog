import { z } from "zod";

// A checked checkbox submits "on". An unchecked checkbox submits nothing.
export const updateSiteSettingsSchema = z
  .object({ requirePostApproval: z.literal("on").optional() })
  .transform(({ requirePostApproval }) => ({
    requirePostApproval: requirePostApproval === "on",
  }));
