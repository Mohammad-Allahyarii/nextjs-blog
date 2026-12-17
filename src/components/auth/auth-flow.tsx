"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { BLOG_NAME } from "@/src/lib/constants/initial.constants";
import { initialAuthFormState } from "@/src/lib/types/auth.types";
import type { AuthFormState, AuthStep } from "@/src/lib/types/auth.types";
import { requestOtpAction, verifyOtpAction } from "@/src/app/auth/actions";
import AuthCard from "@/src/components/auth/auth-card";
import EmailStep from "@/src/components/auth/email-step";
import OtpStep from "@/src/components/auth/otp-step";
import FormError from "@/src/components/common/form-error";
import { useRouter } from "@bprogress/next/app";
import { authClient } from "@/src/lib/auth-client";

const DEFAULT_DESTINATION = "/dashboard";

type AuthFlowProps = {
  onGoogleSignIn?: () => void;
  onResend?: () => void;
  /** Whichever error the URL carried, already mapped to a safe message. */
  errorMessage?: string | null;
  /** False in production while no email provider is configured. */
  emailLoginEnabled: boolean;
  /** A safe path to return to after sign-in, or null for the default page. */
  callbackPath?: string | null;
};

export default function AuthFlow({
  onGoogleSignIn,
  onResend,
  errorMessage,
  emailLoginEnabled,
  callbackPath = null,
}: AuthFlowProps) {
  // The only place a signed-in user is sent: a guest who came from an article
  // returns to it, everyone else keeps the dashboard.
  const destination = callbackPath ?? DEFAULT_DESTINATION;
  const [emailState, submitEmail, isEmailPending] = useActionState(
    requestOtpAction,
    initialAuthFormState,
  );
  const [otpState, submitOtp, isOtpPending] = useActionState(
    verifyOtpAction,
    initialAuthFormState,
  );
  const [code, setCode] = useState("");
  // Holds the exact result the user backed out of: a newer result wins again,
  // so no effect is needed to move between steps.
  const [dismissedEmailState, setDismissedEmailState] =
    useState<AuthFormState | null>(null);

  const router = useRouter();

  useEffect(() => {
    if (otpState.status === "success") {
      router.push(destination);
      // A refresh is not a route change, so it must not show the bar.
      router.refresh({ showProgress: false });
    }
  }, [otpState.status, destination, router]);

  const step: AuthStep =
    emailState.status === "success" && emailState !== dismissedEmailState
      ? "otp"
      : "email";
  const message = (step === "otp" ? otpState.message : emailState.message) ?? errorMessage;

  function handleBack() {
    setCode("");
    setDismissedEmailState(emailState);
  }

  function handleResend() {
    // TODO(logic): resend the code to the stored email
    onResend?.();
  }

  async function handleGoogleSignIn() {
    // TODO(logic): connect Google sign-in here

    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: destination,
      // A new user must finish onboarding first, so the return path waits here.
      newUserCallbackURL: DEFAULT_DESTINATION,
      // A failed callback (a banned account, for example) comes back here.
      errorCallbackURL: "/auth",
    });
    if (error) {
      console.error("google Error", error);
    }

    onGoogleSignIn?.();
  }

  return (
    <div className="flex w-full flex-col items-center">
      <Link
        href="/"
        className="mb-6 inline-block rounded-control text-headline-md text-foreground focus-ring md:mb-8"
      >
        {BLOG_NAME}
      </Link>

      <AuthCard>
        {message ? (
          <div className="mb-4">
            <FormError>{message}</FormError>
          </div>
        ) : null}

        {step === "email" ? (
          <EmailStep
            action={submitEmail}
            state={emailState}
            isPending={isEmailPending}
            onGoogleSignIn={handleGoogleSignIn}
            emailLoginEnabled={emailLoginEnabled}
          />
        ) : (
          <OtpStep
            action={submitOtp}
            state={otpState}
            isPending={isOtpPending}
            value={code}
            onChange={setCode}
            onBack={handleBack}
            onResend={handleResend}
            email={emailState.values?.email}
          />
        )}
      </AuthCard>
    </div>
  );
}
