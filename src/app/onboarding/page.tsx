import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import AuthBrandLink from "@/src/components/auth/auth-brand-link";
import OnboardingFlow from "@/src/components/profile/onboarding-flow";
import OnboardingFooter from "@/src/components/profile/onboarding-footer";
import OnboardingSkeleton from "@/src/components/profile/onboarding-skeleton";
import { requireSession } from "@/src/lib/dal";
import { getSafeCallbackPath } from "@/src/lib/utils/callback-path.utils";
import { completeOnboardingAction } from "./actions";

export const metadata: Metadata = {
  title: "تکمیل پروفایل",
  robots: { index: false, follow: false },
};

type OnboardingPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// The session read cannot be part of the static shell, so it streams in behind
// this boundary instead of blocking the whole page.
export default function OnboardingPage({ searchParams }: OnboardingPageProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex h-16 w-full max-w-canvas items-center gap-4 px-gutter">
          <AuthBrandLink />
        </div>
      </header>

      <main className="flex w-full flex-1 items-start justify-center px-gutter py-6 md:items-center md:py-section">
        <Suspense fallback={<OnboardingSkeleton />}>
          <OnboardingContent searchParams={searchParams} />
        </Suspense>
      </main>

      <OnboardingFooter />
    </div>
  );
}

async function OnboardingContent({ searchParams }: OnboardingPageProps) {
  const session = await requireSession();
  // Onboarding is closed for good once it is done.
  if (session.user.onboardedAt) redirect("/dashboard");

  const params = await searchParams;

  return (
    <OnboardingFlow
      action={completeOnboardingAction}
      initialValues={{
        firstName: session.user.firstName ?? "",
        lastName: session.user.lastName ?? "",
      }}
      // An unsafe or missing return path is ignored.
      callbackPath={getSafeCallbackPath(params.callbackURL)}
    />
  );
}
