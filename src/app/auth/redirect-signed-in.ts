import "server-only";

import { redirect } from "next/navigation";

import { getSession } from "@/src/lib/dal";
import {
  buildOnboardingPath,
  getSafeAuthCallbackPath,
} from "@/src/lib/utils/callback-path.utils";

/**
 * Sends an already signed-in visitor away from the auth page. A user who has
 * not finished onboarding goes to onboarding, with a safe return path kept.
 * A signed-out visitor returns so the page can render the sign-in flow.
 */
export async function redirectSignedInUser(callbackURL: unknown): Promise<void> {
  const session = await getSession();
  if (!session) return;

  const callbackPath = getSafeAuthCallbackPath(callbackURL);

  if (!session.user.onboardedAt) {
    redirect(buildOnboardingPath(callbackPath));
  }

  redirect(callbackPath ?? "/");
}
