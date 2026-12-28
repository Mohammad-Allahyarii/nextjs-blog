"use client";

import Link from "next/link";
import { useState } from "react";

import AuthBrandLink from "@/src/components/auth/auth-brand-link";
import FormError from "@/src/components/common/form-error";
import GoogleButton from "@/src/components/auth/google-button";
import ChevronIcon from "@/src/components/icons/chevron-icon";
import NotebookIllustration from "@/src/components/ui/notebook-illustration";
import { authClient } from "@/src/lib/auth-client";
import { SITE_NAME } from "@/src/lib/constants/site.constants";
import {
  buildOnboardingPath,
  getSafeCallbackPath,
} from "@/src/lib/utils/callback-path.utils";

const DEFAULT_DESTINATION = "/dashboard";

type AuthFlowProps = {
  /** Whichever error the URL carried, already mapped to a safe message. */
  errorMessage?: string | null;
  /** A safe path to return to after sign-in, or null for the default page. */
  callbackPath?: string | null;
};

/**
 * Google-only auth screen: brand bar, form column and the editorial notebook
 * aside. Only a same-origin callback path is ever used as a destination.
 */
export default function AuthFlow({
  errorMessage,
  callbackPath = null,
}: AuthFlowProps) {
  // The page already validates this value; checking again keeps the component
  // safe when it is rendered with a direct prop.
  const safeCallback = getSafeCallbackPath(callbackPath);
  const destination = safeCallback ?? DEFAULT_DESTINATION;
  const [isPending, setIsPending] = useState(false);

  async function handleGoogleSignIn() {
    if (isPending) return;
    setIsPending(true);

    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: destination,
        // A new user finishes onboarding first. A return path waits there, so
        // the name step can send the user straight back to it.
        newUserCallbackURL:
          safeCallback === null
            ? DEFAULT_DESTINATION
            : buildOnboardingPath(safeCallback),
        // A failed callback (a banned account, for example) comes back here.
        errorCallbackURL: "/auth",
      });

      if (error) {
        console.error("google Error", error);
        setIsPending(false);
      }
    } catch (error) {
      console.error("google Error", error);
      setIsPending(false);
    }
  }

  return (
    <main className="flex min-h-dvh flex-col bg-background lg:grid lg:grid-cols-12">
      <section className="flex flex-1 flex-col bg-surface lg:col-span-6 lg:py-section">
        <header className="flex h-16 w-full items-center justify-between gap-4 px-gutter lg:mx-auto lg:h-auto lg:max-w-auth lg:px-0">
          <AuthBrandLink />
          <Link
            href="/"
            className="focus-ring motion-fast inline-flex min-h-control-touch items-center gap-1.5 rounded-control px-1 text-label-md text-muted-foreground hover:text-primary lg:min-h-control-sm"
          >
            <span>بازگشت به خانه</span>
            <ChevronIcon direction="start" className="size-4 shrink-0" />
          </Link>
        </header>

        <div className="mx-auto flex w-full max-w-auth flex-1 flex-col justify-center gap-6 px-gutter py-8 lg:px-0 lg:py-section">
          <div className="flex flex-col gap-2">
            <h1 className="text-headline-lg text-foreground">
              ورود به حساب کاربری
            </h1>
            <p className="text-body-md text-muted-foreground text-pretty">
              دفترچه خود را باز کنید و به جمع نویسندگان و خوانندگان{" "}
              {SITE_NAME} بپیوندید.
            </p>
          </div>

          {errorMessage ? <FormError>{errorMessage}</FormError> : null}

          <GoogleButton onClick={handleGoogleSignIn} loading={isPending} />
        </div>

        <p className="mx-auto w-full max-w-auth px-gutter pb-6 text-body-sm text-subtle-foreground lg:px-0">
          © ۱۴۰۵ {SITE_NAME}
        </p>
      </section>

      <aside
        aria-label="یادداشت تحریریه"
        className="flex flex-col items-center justify-center gap-6 border-t border-border bg-surface-notebook px-gutter py-10 lg:col-span-6 lg:border-s lg:border-t-0 lg:px-section lg:py-section"
      >
        <NotebookIllustration className="h-44 w-60 max-w-full md:h-56 md:w-72" />
        <blockquote className="flex max-w-md flex-col items-center gap-2 text-center">
          <p className="text-title-lg text-foreground text-pretty md:text-headline-md">
            «هر صفحه سفید، دعوتی آرام برای شروع یک گفتگوی تازه با خودمان است.»
          </p>
          <footer className="text-label-md text-muted-foreground">
            از یادداشت‌های تحریریه {SITE_NAME}
          </footer>
        </blockquote>
      </aside>
    </main>
  );
}
