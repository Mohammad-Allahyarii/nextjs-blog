"use client";

import { ButtonLink } from "@/src/components/common/Button";
import Skeleton from "@/src/components/ui/skeleton";
import { authClient } from "@/src/lib/auth-client";

const GUEST_LABEL = "ایجاد حساب نویسنده";
const MEMBER_LABEL = "شروع نوشتن";

/**
 * The only client part of the CTA: the rest of the section stays a Server
 * Component, so the home page keeps its public cache.
 */
export default function WriteCtaButton() {
  const { data, isPending } = authClient.useSession();

  // The skeleton fills the button box, so the row never shifts when the session
  // arrives. The guest label is not shown while pending: a signed-in visitor
  // would see it flash and change.
  if (isPending) {
    return <Skeleton className="h-11 w-40 shrink-0" />;
  }

  const signedIn = data?.user !== undefined;

  return (
    <ButtonLink
      href={signedIn ? "/dashboard/posts/new" : "/auth"}
      variant="outline"
      size="md"
      // One floor width for both labels, so the row keeps its size when the
      // session arrives.
      className="min-w-40 shrink-0"
    >
      {signedIn ? MEMBER_LABEL : GUEST_LABEL}
    </ButtonLink>
  );
}
