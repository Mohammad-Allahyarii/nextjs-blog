"use client";

import { ButtonLink } from "@/src/components/common/Button";
import EditNoteIcon from "@/src/components/icons/edit-note-icon";
import Skeleton from "@/src/components/ui/skeleton";
import { authClient } from "@/src/lib/auth-client";
import { NEW_POST_PATH } from "@/src/lib/constants/post-routes.constants";

const GUEST_LABEL = "ایجاد حساب نویسنده";
const MEMBER_LABEL = "شروع نوشتن";

/**
 * The only client part of the write buttons: the rest of the page stays a
 * Server Component, so the home page keeps its public cache.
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
      href={signedIn ? NEW_POST_PATH : "/auth"}
      variant="primary"
      size="md"
      // One floor width for both labels, so the row keeps its size when the
      // session arrives.
      className="min-w-40 shrink-0"
    >
      <EditNoteIcon className="size-5 shrink-0" />
      {signedIn ? MEMBER_LABEL : GUEST_LABEL}
    </ButtonLink>
  );
}
