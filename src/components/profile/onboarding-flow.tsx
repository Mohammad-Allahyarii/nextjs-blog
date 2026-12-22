"use client";

import { useState } from "react";

import AuthCard from "@/src/components/auth/auth-card";
import OnboardingProgress from "@/src/components/profile/onboarding-progress";
import OnboardingWelcome from "@/src/components/profile/onboarding-welcome";
import ProfileForm from "@/src/components/profile/profile-form";
import { authClient } from "@/src/lib/auth-client";
import { SITE_NAME } from "@/src/lib/constants/site.constants";
import type { ProfileFormState } from "@/src/lib/types/profile.types";

type OnboardingFlowProps = {
  action: (
    previousState: ProfileFormState,
    formData: FormData,
  ) => Promise<ProfileFormState>;
  initialValues: { firstName: string; lastName: string };
  /** Safe path that skips the welcome step and returns the user there. */
  callbackPath?: string | null;
};

/**
 * Two-step onboarding card. Step 1 is the existing name form; step 2 is the
 * welcome choice. The action already sets onboardedAt, so the welcome step
 * lives in client state: a direct open or refresh goes through the page guard
 * again and is redirected as before.
 */
export default function OnboardingFlow({
  action,
  initialValues,
  callbackPath = null,
}: OnboardingFlowProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [firstName, setFirstName] = useState(initialValues.firstName);
  const { refetch } = authClient.useSession();

  async function handleProfileSuccess(state: ProfileFormState) {
    if (state.firstName) setFirstName(state.firstName);

    // Update the shared browser session store before the user can navigate to
    // the home page or dashboard, so the header never shows the old name or a
    // guest state. No router refresh runs here: refreshing /onboarding would
    // hit the one-time guard and skip the welcome step.
    try {
      await refetch({ query: { disableCookieCache: true } });
    } catch (error) {
      console.error("onboarding session refresh failed", error);
    }

    setStep(2);
  }

  return (
    <AuthCard size="wide">
      <div className="flex flex-col gap-6 md:gap-8">
        <OnboardingProgress step={step} />

        {step === 1 ? (
          <section
            aria-labelledby="onboarding-step-title"
            className="flex flex-col gap-5"
          >
            <header className="flex flex-col gap-1.5">
              <h1
                id="onboarding-step-title"
                className="text-headline-lg text-foreground"
              >
                خودتان را معرفی کنید
              </h1>
              <p className="text-body-md text-muted-foreground text-pretty">
                نام و نام خانوادگی شما در کنار نوشته‌ها و دیدگاه‌هایتان در{" "}
                {SITE_NAME} نمایش داده می‌شود.
              </p>
            </header>

            <ProfileForm
              action={action}
              initialValues={initialValues}
              submitLabel="ادامه"
              hiddenFields={
                callbackPath === null ? undefined : { callbackURL: callbackPath }
              }
              onSuccess={handleProfileSuccess}
            />
          </section>
        ) : (
          <OnboardingWelcome firstName={firstName} />
        )}
      </div>
    </AuthCard>
  );
}
