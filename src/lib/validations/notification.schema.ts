import { z } from "zod";

// The Server Action argument comes from the browser and is untrusted.
// Prisma Int is 32-bit, so the upper bound is Int max.
export const notificationIdSchema = z.number().int().positive().max(2147483647);
