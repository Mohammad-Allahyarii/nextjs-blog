import Link from "next/link";

import { SITE_NAME } from "@/src/lib/constants/site.constants";

/** Brand link shared by the auth and onboarding screens. */
export default function AuthBrandLink() {
  return (
    <Link
      href="/"
      className="focus-ring motion-fast inline-flex min-h-control-touch items-center gap-2 rounded-control text-title-lg text-foreground hover:text-primary lg:min-h-control-sm"
    >
      <span
        aria-hidden="true"
        className="size-2.5 shrink-0 rounded-chip bg-primary"
      />
      <span>{SITE_NAME}</span>
    </Link>
  );
}
