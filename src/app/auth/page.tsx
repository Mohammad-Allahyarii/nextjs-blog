import type { Metadata } from "next";
import { Suspense } from "react";
import AuthFlow from "@/src/components/auth/auth-flow";
import { getAuthErrorMessage } from "@/src/lib/constants/auth-error.constants";
import { EMAIL_OTP_ENABLED } from "@/src/lib/email";
import { getSafeCallbackPath } from "@/src/lib/utils/callback-path.utils";

export const metadata: Metadata = {
  title: "ورود به حساب کاربری",
  description: "ورود به حساب کاربری برای نوشتن و ثبت دیدگاه",
  robots: { index: false, follow: false },
};

type AuthPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// Reading searchParams is uncached data, so it stays behind its own boundary.
async function AuthPageContent({ searchParams }: AuthPageProps) {
  const params = await searchParams;

  return (
    <AuthFlow
      errorMessage={getAuthErrorMessage(params.error)}
      emailLoginEnabled={EMAIL_OTP_ENABLED}
      // An unsafe or missing value falls back to the default destination.
      callbackPath={getSafeCallbackPath(params.callbackURL)}
    />
  );
}

export default function AuthPage(props: AuthPageProps) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-background px-gutter py-10">
      <Suspense fallback={<AuthFlow emailLoginEnabled={EMAIL_OTP_ENABLED} />}>
        <AuthPageContent {...props} />
      </Suspense>
    </main>
  );
}
