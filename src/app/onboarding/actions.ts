"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { BANNED_USER_MESSAGE } from "@/src/lib/constants/ban.constants";
import { requireActiveUser, requireSession } from "@/src/lib/dal";
import { db } from "@/src/lib/db";
import { profileSchema } from "@/src/lib/validations/profile.schema";
import type { ProfileFormState } from "@/src/lib/types/profile.types";
import { getSafeCallbackPath } from "@/src/lib/utils/callback-path.utils";

const DASHBOARD_PATH = "/dashboard";
const GENERIC_ERROR = "ذخیره‌سازی انجام نشد. لطفاً دوباره تلاش کنید.";

export async function completeOnboardingAction(
  _previousState: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  // requireSession, not requireUser: the onboarding guard would loop here.
  const session = await requireSession();

  // Onboarding is one-time: it must never work as an edit endpoint.
  if (session.user.onboardedAt) redirect(DASHBOARD_PATH);

  const activeUser = await requireActiveUser(session.user.id);
  if (!activeUser.ok) return { formError: BANNED_USER_MESSAGE };

  const parsed = profileSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
  });
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  const { firstName, lastName } = parsed.data;

  try {
    // The null condition on onboardedAt makes the write run at most once, so a
    // double submit or a direct call cannot onboard the same user twice.
    await db.user.updateMany({
      where: { id: session.user.id, onboardedAt: null },
      data: {
        firstName,
        lastName,
        // Keep the Better Auth display name in sync with the two fields.
        name: `${firstName} ${lastName}`,
        onboardedAt: new Date(),
      },
    });
  } catch (error) {
    console.error("[onboarding] failed to complete onboarding", error);
    return { formError: GENERIC_ERROR };
  }

  // A safe return path goes straight back after the name step and skips the
  // welcome step; unsafe values are ignored.
  const callbackPath = getSafeCallbackPath(formData.get("callbackURL"));

  // redirect() works by throwing, so it must stay outside try/catch.
  if (callbackPath !== null) redirect(callbackPath);

  return { status: "success", firstName };
}
