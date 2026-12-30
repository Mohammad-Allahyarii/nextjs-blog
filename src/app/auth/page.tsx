import type { Metadata } from "next";
import { Suspense } from "react";
import AuthFlow from "@/src/components/auth/auth-flow";
import { getAuthErrorMessage } from "@/src/lib/constants/auth-error.constants";
import { getSafeAuthCallbackPath } from "@/src/lib/utils/callback-path.utils";
import { redirectSignedInUser } from "./redirect-signed-in";

export const metadata: Metadata = {
  title: "ورود به حساب کاربری",
  description: "ورود به حساب کاربری برای نوشتن و ثبت دیدگاه",
  robots: { index: false, follow: false },
};

type AuthPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// Reading searchParams and the session is uncached data, so it stays behind
// its own boundary.
async function AuthPageContent({ searchParams }: AuthPageProps) {
  const params = await searchParams;

  // A signed-in visitor never sees the sign-in flow again.
  await redirectSignedInUser(params.callbackURL);

  return (
    <AuthFlow
      errorMessage={getAuthErrorMessage(params.error)}
      // An unsafe or missing value falls back to the default destination.
      callbackPath={getSafeAuthCallbackPath(params.callbackURL)}
    />
  );
}

export default function AuthPage(props: AuthPageProps) {
  return (
    <Suspense fallback={<AuthFlow />}>
      <AuthPageContent {...props} />
    </Suspense>
  );
}
