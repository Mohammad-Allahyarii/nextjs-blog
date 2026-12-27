"use client";

import Link from "next/link";

import { ButtonLink } from "@/src/components/common/Button";
import Avatar from "@/src/components/ui/avatar";
import Skeleton from "@/src/components/ui/skeleton";
import { authClient } from "@/src/lib/auth-client";

// The box keeps one width for every state, so the header never shifts when the
// session arrives. The skeleton fills the same box, hence the same size.
const STATE_BOX = "flex h-11 min-w-max items-center justify-end";

const LOGIN_LABEL = "ورود / ثبت‌نام";

/**
 * The only client component in the header. It reads the session in the browser
 * with the existing client helper, so the public pages stay cacheable.
 */
export default function HeaderUserMenu() {
  const { data, isPending } = authClient.useSession();

  if (isPending) {
    return (
      <div className={STATE_BOX}>
        <Skeleton className="h-control-md w-32 max-lg:h-control-touch" />
      </div>
    );
  }

  const user = data?.user;

  if (user === undefined) {
    return (
      <div className={STATE_BOX}>
        <ButtonLink href="/auth" variant="primary" size="md">
          {LOGIN_LABEL}
        </ButtonLink>
      </div>
    );
  }

  return (
    <div className={STATE_BOX}>
      <Link
        href="/dashboard"
        aria-label={`داشبورد ${user.name}`}
        className="focus-ring motion-fast inline-flex size-11 items-center justify-center rounded-chip"
      >
        <Avatar name={user.name} src={user.image} size="sm" />
      </Link>
    </div>
  );
}
